import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { INotificationModuleService, IOrderModuleService } from '@medusajs/framework/types'
import { SubscriberArgs, SubscriberConfig } from '@medusajs/medusa'
import { render } from '@react-email/components'
import * as React from 'react'
import {
  BACKEND_URL,
  MAILGUN_ENABLED,
  MAILGUN_FROM_EMAIL,
  RESEND_FROM_EMAIL,
  SENDGRID_ENABLED,
  SENDGRID_FROM_EMAIL,
  SENDGRID_ORDER_PLACED_TEMPLATE_ID,
  STOREFRONT_URL,
} from '../lib/constants'
import { EmailTemplates } from '../modules/email-notifications/templates'
import { OrderConfirmationEmail } from '../modules/email-notifications/templates/shop/order-confirmation'
import { OrderNotifyEmail } from '../modules/email-notifications/templates/shop/order-notify'
import { ShopOrder } from '../modules/email-notifications/templates/shop/shared'

/**
 * Two emails per order: a Dutch confirmation to the customer and a heads up to
 * the shop (ORDER_NOTIFY_EMAIL, else the sender address).
 *
 * With Mailgun or SendGrid the emails are rendered here from the React
 * templates in templates/shop and sent as HTML, so they need no template in
 * the provider's dashboard. A SENDGRID_ORDER_PLACED_TEMPLATE_ID, when set, still
 * wins for the customer email on SendGrid. With Resend the existing
 * order-placed template is used as before.
 */
export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<any>) {
  const notificationModuleService: INotificationModuleService = container.resolve(Modules.NOTIFICATION)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  if (MAILGUN_ENABLED || (SENDGRID_ENABLED && !SENDGRID_ORDER_PLACED_TEMPLATE_ID)) {
    await sendRenderedEmails(container, notificationModuleService, data.id, logger)
    return
  }

  const orderModuleService: IOrderModuleService = container.resolve(Modules.ORDER)
  const order = await orderModuleService.retrieveOrder(data.id, { relations: ['items', 'summary', 'shipping_address'] })

  // Digital orders have no shipping address at all. This used to read
  // `order.shipping_address.id` unguarded and outside the try block, so such an
  // order threw here and the confirmation email was never sent.
  const shippingAddress = order.shipping_address ?? null

  const template = SENDGRID_ENABLED ? SENDGRID_ORDER_PLACED_TEMPLATE_ID! : EmailTemplates.ORDER_PLACED

  try {
    await notificationModuleService.createNotifications({
      to: order.email,
      channel: 'email',
      template,
      data: {
        emailOptions: {
          // RESEND_FROM_EMAIL comes from lib/constants, which falls back to
          // RESEND_FROM. Reading process.env directly here missed that
          // fallback, so the reply-to was empty on every deploy configured
          // with RESEND_FROM, which is what the Railway template sets.
          replyTo: process.env.ORDER_REPLY_TO_EMAIL || RESEND_FROM_EMAIL,
          subject: 'Your order has been placed'
        },
        order,
        shippingAddress,
        preview: 'Thank you for your order!'
      }
    })
  } catch (error) {
    console.error('Error sending order confirmation notification:', error)
  }
}

async function sendRenderedEmails(
  container: SubscriberArgs<any>['container'],
  notifications: INotificationModuleService,
  orderId: string,
  logger: { error: (msg: string) => void; info: (msg: string) => void }
) {
  // Query, not the order module: it calculates the totals, which the module
  // only stores as raw line amounts.
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'display_id',
      'email',
      'currency_code',
      'created_at',
      'total',
      'item_total',
      'shipping_total',
      'tax_total',
      'discount_total',
      'items.id',
      'items.product_title',
      'items.variant_title',
      'items.thumbnail',
      'items.quantity',
      'items.total',
      'shipping_address.*',
      'shipping_methods.name',
    ],
    filters: { id: orderId },
  })

  if (!order) {
    logger.error(`Order emails: order ${orderId} not found`)
    return
  }

  const shopOrder = order as unknown as ShopOrder
  // A from address may carry a display name ("Name <a@b.com>"). The contact
  // line in the email and the recipient of the shop notification need the bare
  // address.
  const fromAddress = (MAILGUN_FROM_EMAIL || SENDGRID_FROM_EMAIL || '').replace(/^.*<(.+)>\s*$/, '$1')
  const contactEmail = process.env.ORDER_REPLY_TO_EMAIL || fromAddress
  const notifyEmail = process.env.ORDER_NOTIFY_EMAIL || fromAddress

  // Each email on its own, so a failure of one never stops the other.
  try {
    const html = await render(
      React.createElement(OrderConfirmationEmail, {
        order: shopOrder,
        storefrontUrl: STOREFRONT_URL,
        contactEmail,
      })
    )
    await notifications.createNotifications({
      to: shopOrder.email,
      channel: 'email',
      template: 'order-confirmation',
      content: { subject: `Je bestelling #${shopOrder.display_id} bij Bamboo First`, html },
      data: {},
    })
    logger.info(`Order emails: confirmation sent for order #${shopOrder.display_id}`)
  } catch (error: any) {
    logger.error(`Order emails: confirmation for order ${orderId} failed: ${error?.message}`)
  }

  if (!notifyEmail) {
    return
  }
  try {
    const html = await render(
      React.createElement(OrderNotifyEmail, {
        order: shopOrder,
        adminUrl: `${/^https?:\/\//.test(BACKEND_URL) ? BACKEND_URL : `https://${BACKEND_URL}`}/app/orders/${shopOrder.id}`,
        storefrontUrl: STOREFRONT_URL,
      })
    )
    await notifications.createNotifications({
      to: notifyEmail,
      channel: 'email',
      template: 'order-notify',
      content: {
        subject: `Nieuwe bestelling #${shopOrder.display_id}: ${new Intl.NumberFormat('nl-NL', {
          style: 'currency',
          currency: shopOrder.currency_code.toUpperCase(),
        }).format(Number(shopOrder.total))}`,
        html,
      },
      data: {},
    })
  } catch (error: any) {
    logger.error(`Order emails: shop notification for order ${orderId} failed: ${error?.message}`)
  }
}

export const config: SubscriberConfig = {
  event: 'order.placed'
}
