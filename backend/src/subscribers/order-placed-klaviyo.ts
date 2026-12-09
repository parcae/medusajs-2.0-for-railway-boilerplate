import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { SubscriberArgs, SubscriberConfig } from '@medusajs/medusa'

/**
 * "Placed Order" to Klaviyo, the event that stops the abandoned cart and
 * abandoned checkout flows for this shopper (the storefront sends the events
 * that start them, see storefront/src/lib/util/klaviyo.ts).
 *
 * Sent from here rather than from the order confirmation page because Mollie's
 * webhook can place the order while the shopper never returns to the store;
 * the page would miss those orders and the shopper would get a reminder for a
 * cart they paid for.
 *
 * Reads KLAVIYO_PRIVATE_API_KEY, Bamboo First's own account. Not the older
 * KLAVIYO_API_KEY variable, which belonged to a disabled plugin. Without the
 * key it does nothing. A failure is logged and never touches the order.
 *
 * It also subscribes the buyer to the newsletter list in
 * KLAVIYO_NEWSLETTER_LIST_ID when they left "Stuur me af en toe nieuws" on in
 * the checkout (order metadata marketing_opt_in, copied from the cart). That
 * box is ticked by default, which is allowed only as the soft opt-in for
 * customers, so only a placed order subscribes anyone. The list must be single
 * opt-in, or Klaviyo asks the buyer to confirm first.
 */
export default async function orderPlacedKlaviyo({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const key = process.env.KLAVIYO_PRIVATE_API_KEY
  if (!key) {
    return
  }
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  try {
    const {
      data: [order],
    } = await query.graph({
      entity: 'order',
      fields: [
        'id',
        'display_id',
        'email',
        'total',
        'currency_code',
        'items.product_id',
        'items.variant_id',
        'items.product_title',
        'items.variant_title',
        'items.thumbnail',
        'items.quantity',
        'items.unit_price',
        'items.total',
        'metadata',
      ],
      filters: { id: data.id },
    })
    if (!order?.email) {
      return
    }

    const items = (order.items ?? []).filter(Boolean) as any[]
    const res = await fetch('https://a.klaviyo.com/api/events', {
      method: 'POST',
      headers: {
        Authorization: `Klaviyo-API-Key ${key}`,
        revision: '2024-10-15',
        'Content-Type': 'application/vnd.api+json',
        Accept: 'application/vnd.api+json',
      },
      body: JSON.stringify({
        data: {
          type: 'event',
          attributes: {
            properties: {
              OrderId: order.display_id,
              ItemNames: items.map((item) => item.product_title),
              ItemCount: items.reduce((sum, item) => sum + Number(item.quantity), 0),
              Items: items.map((item) => ({
                ProductID: item.product_id,
                VariantID: item.variant_id,
                ProductName: item.product_title,
                VariantName: item.variant_title,
                Quantity: Number(item.quantity),
                ItemPrice: Number(item.unit_price),
                RowTotal: Number(item.total),
                ImageURL: item.thumbnail,
              })),
            },
            value: Number(order.total),
            value_currency: String(order.currency_code).toUpperCase(),
            // One event per order, even when Mollie's webhook and the return
            // page both complete the cart.
            unique_id: `order-${order.id}`,
            metric: { data: { type: 'metric', attributes: { name: 'Placed Order' } } },
            profile: { data: { type: 'profile', attributes: { email: order.email } } },
          },
        },
      }),
    })
    if (!res.ok) {
      logger.warn(`Klaviyo: Placed Order for order #${order.display_id} failed with HTTP ${res.status}`)
    }

    const listId = process.env.KLAVIYO_NEWSLETTER_LIST_ID
    if (listId && (order.metadata as any)?.marketing_opt_in === true) {
      const sub = await fetch('https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs', {
        method: 'POST',
        headers: {
          Authorization: `Klaviyo-API-Key ${key}`,
          revision: '2024-10-15',
          'Content-Type': 'application/vnd.api+json',
          Accept: 'application/vnd.api+json',
        },
        body: JSON.stringify({
          data: {
            type: 'profile-subscription-bulk-create-job',
            attributes: {
              custom_source: 'Checkout (soft opt-in)',
              profiles: {
                data: [
                  {
                    type: 'profile',
                    attributes: {
                      email: order.email,
                      subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } },
                    },
                  },
                ],
              },
            },
            relationships: { list: { data: { type: 'list', id: listId } } },
          },
        }),
      })
      if (!sub.ok) {
        logger.warn(`Klaviyo: newsletter subscribe for order #${order.display_id} failed with HTTP ${sub.status}`)
      }
    }
  } catch (error: any) {
    logger.warn(`Klaviyo: Placed Order for order ${data.id} could not be sent: ${error?.message}`)
  }
}

export const config: SubscriberConfig = {
  event: 'order.placed',
}
