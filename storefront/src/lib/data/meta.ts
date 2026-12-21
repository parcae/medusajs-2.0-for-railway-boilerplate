"use server"

import { cookies, headers } from "next/headers"

import { CONSENT_COOKIE, parseConsent } from "@lib/util/consent"

/**
 * What the backend needs to send the Purchase to Meta's Conversions API
 * (backend/src/subscribers/order-placed-meta.ts) and have Meta match it to
 * the ad click and to the Pixel's own Purchase: the _fbp and _fbc cookies,
 * the shopper's IP address and browser. Saved on the cart when the checkout
 * is submitted; Medusa copies it onto the order.
 *
 * Read here, on the server, because only the request that reaches the
 * storefront has the shopper's IP. The order itself is often placed by
 * Mollie's webhook, which carries none of this.
 *
 * Only with consent for marketing cookies, the same choice that loads the
 * Pixel. Without it this returns null and the backend sends nothing.
 */
export async function metaAttribution() {
  if (!process.env.NEXT_PUBLIC_META_PIXEL_ID) return null

  const cookieStore = await cookies()
  const consent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value)
  if (!consent?.marketing) return null

  const h = await headers()
  // Railway's proxy puts the client first in X-Forwarded-For.
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    undefined

  return {
    fbp: cookieStore.get("_fbp")?.value,
    fbc: cookieStore.get("_fbc")?.value,
    ip,
    ua: h.get("user-agent") ?? undefined,
  }
}
