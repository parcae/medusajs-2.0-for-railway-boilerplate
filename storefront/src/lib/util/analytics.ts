import { HttpTypes } from "@medusajs/types"
import { readConsent } from "./consent"

/**
 * E-commerce events for GA4 and the Meta Pixel. Both functions are only
 * defined on window once the visitor consented to that category (see
 * src/modules/common/components/tracking), so a call without consent, or
 * without an ID configured, does nothing.
 *
 * Amounts are in euros as Medusa 2 stores them (28.95, not 2895).
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    clarity?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}

export type TrackedItem = {
  id: string
  name: string
  variant?: string
  price: number
  quantity: number
}

type EventName =
  | "view_item"
  | "add_to_cart"
  | "begin_checkout"
  | "add_payment_info"
  | "purchase"

const META_EVENT: Record<EventName, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  add_payment_info: "AddPaymentInfo",
  purchase: "Purchase",
}

export function trackEvent(
  name: EventName,
  data: {
    currency: string
    value: number
    items: TrackedItem[]
    transactionId?: string
    shipping?: number
    tax?: number
  }
) {
  if (typeof window === "undefined") return
  const consent = readConsent()
  const wantGa = !!process.env.NEXT_PUBLIC_GA4_ID && !!consent?.analytics
  const wantPixel = !!process.env.NEXT_PUBLIC_META_PIXEL_ID && !!consent?.marketing
  if (!wantGa && !wantPixel) return

  // On a fresh page load (a product page opened from an ad, the order page
  // after Mollie) the page's own effects run before the tracking scripts
  // define gtag and fbq. Waiting a few seconds for them keeps those first
  // events instead of dropping them.
  let tries = 0
  const attempt = () => {
    const ready = (!wantGa || !!window.gtag) && (!wantPixel || !!window.fbq)
    if (ready || tries++ >= 20) send(name, data, wantPixel)
    else setTimeout(attempt, 250)
  }
  attempt()
}

function send(
  name: EventName,
  data: Parameters<typeof trackEvent>[1],
  wantPixel: boolean
) {
  const currency = data.currency.toUpperCase()
  // One ID for the Pixel and the Conversions API, so Meta keeps one of the
  // two copies. A purchase uses its order number, which the backend knows too.
  const eventId = data.transactionId
    ? `order-${data.transactionId}`
    : `${name}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

  try {
    window.gtag?.("event", name, {
      currency,
      value: data.value,
      transaction_id: data.transactionId,
      shipping: data.shipping,
      tax: data.tax,
      items: data.items.map((item) => ({
        item_id: item.id,
        item_name: item.name,
        item_variant: item.variant,
        item_brand: "Bamboo First",
        price: item.price,
        quantity: item.quantity,
      })),
    })
  } catch {}

  try {
    window.fbq?.(
      "track",
      META_EVENT[name],
      {
        currency,
        value: data.value,
        content_type: "product",
        content_ids: data.items.map((item) => item.id),
        contents: data.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
        num_items: data.items.reduce((sum, item) => sum + item.quantity, 0),
      },
      // An event ID lets Meta drop a repeat, for example a reload of the
      // order page, and match the server-side copy of the event.
      { eventID: eventId }
    )
  } catch {}

  // The server-side copy (src/app/api/meta-event), also when a blocker kept
  // the Pixel from loading. The purchase is sent by the backend instead.
  // keepalive lets it finish when the shopper leaves the page right away.
  if (wantPixel && name !== "purchase") {
    fetch("/api/meta-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_name: META_EVENT[name],
        event_id: eventId,
        url: window.location.href,
        currency,
        value: data.value,
        items: data.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      }),
    }).catch(() => {})
  }
}

/** Cart and order lines in the shape trackEvent takes. The id is the variant
 * id, the same id the Google feed uses, so GA4 and Merchant Center match. */
export const lineItemsForTracking = (
  items?: (HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem)[] | null
): TrackedItem[] =>
  (items ?? []).map((item) => ({
    id: item.variant_id ?? item.id,
    name: item.product_title ?? item.title,
    variant: item.variant_title ?? undefined,
    price: Number(item.unit_price ?? 0),
    quantity: Number(item.quantity ?? 1),
  }))
