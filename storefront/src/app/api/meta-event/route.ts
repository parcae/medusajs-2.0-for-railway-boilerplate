import { createHash } from "crypto"
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"

import { retrieveCart } from "@lib/data/cart"
import { CONSENT_COOKIE, parseConsent } from "@lib/util/consent"

/**
 * The server-side copy of the Pixel's browsing events for Meta's Conversions
 * API: ViewContent, AddToCart, InitiateCheckout and AddPaymentInfo. The
 * browser posts each event here right after giving it to the Pixel, with the
 * same event ID, so Meta keeps one of the two (src/lib/util/analytics.ts).
 * Visitors whose browser blocks the Pixel still reach this.
 *
 * Purchase is not here: the backend sends it when the order is placed
 * (backend/src/subscribers/order-placed-meta.ts), also when the shopper never
 * comes back from Mollie.
 *
 * A route rather than a server action because Next runs a page's server
 * actions one at a time: a tracking call would hold up the next add to cart
 * or checkout step behind Meta's answer.
 *
 * Reads META_CAPI_ACCESS_TOKEN on the Storefront service (the same token as
 * the backend's) and NEXT_PUBLIC_META_PIXEL_ID. META_TEST_EVENT_CODE sends to
 * the Test events tab only. Without consent for marketing cookies, the same
 * choice that loads the Pixel, nothing is sent.
 */

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v26.0"

// Anyone can post here, so only these events, in the shape the storefront
// sends, ever reach Meta.
const EVENTS = new Set(["ViewContent", "AddToCart", "InitiateCheckout", "AddPaymentInfo"])

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex")

type Body = {
  event_name?: string
  event_id?: string
  url?: string
  currency?: string
  value?: number
  items?: { id?: string; quantity?: number; price?: number }[]
}

export async function POST(req: NextRequest) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID
  const token = process.env.META_CAPI_ACCESS_TOKEN
  if (!pixelId || !token) {
    return new NextResponse(null, { status: 204 })
  }

  const cookieStore = await cookies()
  if (!parseConsent(cookieStore.get(CONSENT_COOKIE)?.value)?.marketing) {
    return new NextResponse(null, { status: 204 })
  }

  let body: Body
  try {
    body = await req.json()
  } catch {
    return new NextResponse(null, { status: 400 })
  }
  if (
    !body.event_name ||
    !EVENTS.has(body.event_name) ||
    !body.event_id ||
    !/^[\w-]{8,64}$/.test(body.event_id)
  ) {
    return new NextResponse(null, { status: 400 })
  }

  // Only a page of this store as the source URL.
  let sourceUrl: string | undefined
  try {
    const url = new URL(String(body.url))
    if (url.host === req.nextUrl.host) sourceUrl = url.toString()
  } catch {}

  const items = (Array.isArray(body.items) ? body.items : [])
    .slice(0, 50)
    .filter((item) => typeof item?.id === "string")
    .map((item) => ({
      id: String(item.id),
      quantity: Math.max(1, Math.min(1000, Number(item.quantity) || 1)),
      item_price: Number(item.price) || 0,
    }))

  // From the checkout on, the cart knows the shopper's email, which Meta
  // matches far better than cookies alone.
  const email =
    body.event_name === "InitiateCheckout" || body.event_name === "AddPaymentInfo"
      ? (await retrieveCart().catch(() => null))?.email?.trim().toLowerCase()
      : undefined

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    undefined

  const event = {
    event_name: body.event_name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: body.event_id,
    action_source: "website",
    event_source_url: sourceUrl,
    user_data: {
      em: email ? [sha256(email)] : undefined,
      client_ip_address: ip,
      client_user_agent: req.headers.get("user-agent") ?? undefined,
      fbp: cookieStore.get("_fbp")?.value,
      fbc: cookieStore.get("_fbc")?.value,
    },
    custom_data: {
      currency: String(body.currency ?? "eur").toUpperCase().slice(0, 3),
      value: Number(body.value) || 0,
      content_type: "product",
      content_ids: items.map((item) => item.id),
      contents: items,
      num_items: items.reduce((sum, item) => sum + item.quantity, 0),
    },
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: [event],
        access_token: token,
        ...(process.env.META_TEST_EVENT_CODE
          ? { test_event_code: process.env.META_TEST_EVENT_CODE }
          : {}),
      }),
      cache: "no-store",
    })
    if (!res.ok) {
      // Meta's error names the field it refused; it never echoes the token.
      const detail = await res.text().catch(() => "")
      console.warn(`Meta CAPI: ${body.event_name} failed with HTTP ${res.status} ${detail.slice(0, 300)}`)
    }
  } catch (error: any) {
    console.warn(`Meta CAPI: ${body.event_name} could not be sent: ${error?.message}`)
  }
  return new NextResponse(null, { status: 204 })
}
