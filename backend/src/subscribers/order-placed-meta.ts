import { createHash } from 'crypto'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { SubscriberArgs, SubscriberConfig } from '@medusajs/medusa'
import { STOREFRONT_URL } from '../lib/constants'

/**
 * The Purchase for Meta's Conversions API, the server-side twin of the Pixel's
 * Purchase on the order confirmation page. Browsers that block the Pixel, and
 * shoppers who pay with Mollie and never come back to the store, are still
 * counted, which is what Meta's ad delivery learns from.
 *
 * Both events carry the same event ID, `order-<order number>`, so Meta keeps
 * one of them when both arrive. The storefront builds that ID from
 * display_id (modules/order/components/purchase-event), and so does this.
 *
 * Sent only when the shopper consented to marketing cookies: the storefront
 * then saves the _fbp and _fbc cookies, IP and browser on the cart as
 * metadata.meta_capi (storefront/src/lib/data/meta.ts) and Medusa copies it
 * onto the order. Without it nothing is sent, the same as the Pixel. Name,
 * email, phone and address go to Meta only as SHA-256 hashes, as Meta asks.
 *
 * Reads META_PIXEL_ID (the dataset ID, the same number as the storefront's
 * NEXT_PUBLIC_META_PIXEL_ID) and META_CAPI_ACCESS_TOKEN, generated in Events
 * Manager under the dataset's Settings. Without either it does nothing.
 * META_TEST_EVENT_CODE, from the Test events tab, sends the events there
 * instead of counting them; remove it once they show up. A failure is logged
 * and never touches the order.
 */

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v26.0'

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

/** Trimmed, lower case, hashed; undefined for an empty value. */
const hashed = (value?: string | null, normalize = (v: string) => v) => {
  const clean = normalize(String(value ?? '').trim().toLowerCase())
  return clean ? [sha256(clean)] : undefined
}

const CALLING_CODE: Record<string, string> = { nl: '31', be: '32', de: '49', lu: '352', fr: '33' }

/**
 * Meta wants digits with the country code and no leading zero: 06 12345678
 * from a Dutch address becomes 31612345678. Shoppers type every variant
 * (+31, 0031, 06...), so all of them end up the same.
 */
const normalizePhone = (country?: string | null) => (raw: string) => {
  let digits = raw.replace(/\D/g, '')
  if (raw.startsWith('+')) return digits
  if (digits.startsWith('00')) return digits.slice(2)
  const code = CALLING_CODE[String(country ?? '').toLowerCase()]
  if (code && digits.startsWith('0')) digits = code + digits.slice(1)
  return digits
}

export default async function orderPlacedMeta({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const pixelId = process.env.META_PIXEL_ID
  const token = process.env.META_CAPI_ACCESS_TOKEN
  if (!pixelId || !token) {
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
        'customer_id',
        'total',
        'currency_code',
        'created_at',
        'metadata',
        'shipping_address.first_name',
        'shipping_address.last_name',
        'shipping_address.city',
        'shipping_address.postal_code',
        'shipping_address.country_code',
        'shipping_address.phone',
        'billing_address.phone',
        'items.variant_id',
        'items.quantity',
        'items.unit_price',
      ],
      filters: { id: data.id },
    })
    const attribution = (order?.metadata as any)?.meta_capi
    if (!order || !attribution) {
      return
    }

    const address = order.shipping_address as any
    const country = address?.country_code
    const items = ((order.items ?? []).filter(Boolean) as any[]).filter((item) => item.variant_id)
    const placed = order.created_at ? new Date(order.created_at as any) : new Date()

    const event = {
      event_name: 'Purchase',
      event_time: Math.floor(placed.getTime() / 1000),
      event_id: `order-${order.display_id ?? order.id}`,
      action_source: 'website',
      event_source_url: `${STOREFRONT_URL}/${String(country ?? 'nl').toLowerCase()}/order/confirmed/${order.id}`,
      user_data: {
        em: hashed(order.email),
        ph: hashed(address?.phone || (order.billing_address as any)?.phone, normalizePhone(country)),
        fn: hashed(address?.first_name),
        ln: hashed(address?.last_name),
        ct: hashed(address?.city, (v) => v.replace(/[^\p{L}]/gu, '')),
        zp: hashed(address?.postal_code, (v) => v.replace(/\s/g, '')),
        country: hashed(country),
        external_id: hashed(order.customer_id || order.email),
        client_ip_address: attribution.ip || undefined,
        client_user_agent: attribution.ua || undefined,
        fbp: attribution.fbp || undefined,
        fbc: attribution.fbc || undefined,
      },
      custom_data: {
        currency: String(order.currency_code).toUpperCase(),
        value: Number(order.total),
        order_id: String(order.display_id ?? order.id),
        content_type: 'product',
        // Variant IDs, the IDs the Pixel and the product feeds use.
        content_ids: items.map((item) => item.variant_id),
        contents: items.map((item) => ({
          id: item.variant_id,
          quantity: Number(item.quantity),
          item_price: Number(item.unit_price),
        })),
        num_items: items.reduce((sum, item) => sum + Number(item.quantity), 0),
      },
    }

    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: [event],
        access_token: token,
        ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
      }),
    })
    if (!res.ok) {
      // Meta's error says which field it refused; it never echoes the token.
      const detail = await res.text().catch(() => '')
      logger.warn(
        `Meta CAPI: Purchase for order #${order.display_id} failed with HTTP ${res.status} ${detail.slice(0, 300)}`
      )
    }
  } catch (error: any) {
    logger.warn(`Meta CAPI: Purchase for order ${data.id} could not be sent: ${error?.message}`)
  }
}

export const config: SubscriberConfig = {
  event: 'order.placed',
}
