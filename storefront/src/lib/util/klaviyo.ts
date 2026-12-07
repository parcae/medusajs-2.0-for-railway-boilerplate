import { createHash } from "crypto"
import { HttpTypes } from "@medusajs/types"

/**
 * Server-side events to Klaviyo, for the abandoned cart and abandoned checkout
 * emails. Bamboo First has its own Klaviyo account; its private API key sits in
 * KLAVIYO_PRIVATE_API_KEY on the Storefront service (and on the Backend, which
 * sends "Placed Order"). Without the key every call here does nothing, so a
 * store without Klaviyo works as before.
 *
 * Sent from the server, not with Klaviyo's script in the browser: no key or
 * script in the page, nothing an ad blocker can stop, and no tracking cookie.
 *
 * The metrics, and the flows in Klaviyo that listen to them:
 * - "Started Checkout": a valid email in the checkout. Abandoned cart flow.
 * - "Checkout Payment Started": the shopper clicked Nu betalen and went to
 *   Mollie. Abandoned checkout flow.
 * - "Checkout Payment Failed": Mollie sent the shopper back unpaid.
 * - "Placed Order" (backend): ends both flows.
 */

const API = "https://a.klaviyo.com/api/events"
// Klaviyo versions its API by date; this one has the events endpoint as used.
const REVISION = "2024-10-15"

export const KLAVIYO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const klaviyoEnabled = () => !!process.env.KLAVIYO_PRIVATE_API_KEY

export async function trackKlaviyoEvent({
  metric,
  email,
  properties,
  value,
  uniqueId,
}: {
  metric: string
  email: string
  properties: Record<string, unknown>
  value?: number
  uniqueId: string
}) {
  const key = process.env.KLAVIYO_PRIVATE_API_KEY
  if (!key || !KLAVIYO_EMAIL.test(email)) {
    return
  }
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${key}`,
        revision: REVISION,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/vnd.api+json",
      },
      body: JSON.stringify({
        data: {
          type: "event",
          attributes: {
            properties,
            ...(value != null ? { value, value_currency: "EUR" } : {}),
            unique_id: uniqueId,
            metric: { data: { type: "metric", attributes: { name: metric } } },
            profile: { data: { type: "profile", attributes: { email } } },
          },
        },
      }),
      cache: "no-store",
    })
    if (!res.ok) {
      // The status only: the body can echo the request, email included.
      console.warn(`Klaviyo "${metric}" event failed: HTTP ${res.status}`)
    }
  } catch {
    console.warn(`Klaviyo "${metric}" event could not be sent`)
  }
}

/**
 * What the emails show: the items, the total and a link that puts the same
 * items back in a cart. The link is the /buy permalink (app/buy), which builds
 * a fresh cart, so it works on another device and never carries the cart's id,
 * which is all it takes to read the cart and its address.
 */
export function cartEventProperties(
  cart: HttpTypes.StoreCart,
  baseUrl: string,
  countryCode: string
) {
  const base = baseUrl.replace(/\/+$/, "")
  const items = (cart.items ?? []).filter((item) => item.variant_id)
  const permalink = items
    .map((item) => `${item.variant_id}:${item.quantity}`)
    .join(",")

  return {
    properties: {
      CheckoutURL: `${base}/buy/${permalink}?context/address_country=${countryCode}`,
      ItemNames: items.map((item) => item.product_title),
      ItemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      Items: items.map((item) => ({
        ProductID: item.product_id,
        VariantID: item.variant_id,
        ProductName: item.product_title,
        VariantName: item.variant_title,
        Quantity: item.quantity,
        ItemPrice: item.unit_price,
        RowTotal: item.total,
        ImageURL: item.thumbnail,
        ProductURL: `${base}/${countryCode}/products/${item.product_handle}`,
      })),
    },
    value: cart.total ?? cart.item_total ?? 0,
    // Same cart, same items and same email: one event, however often the
    // field is left. Klaviyo drops a repeat of a unique_id.
    fingerprint: (metric: string, email: string) =>
      createHash("sha256")
        .update([metric, cart.id, email, permalink].join("|"))
        .digest("hex"),
  }
}
