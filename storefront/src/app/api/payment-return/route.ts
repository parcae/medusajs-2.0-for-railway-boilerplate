import { sdk } from "@lib/config"
import {
  getAuthHeaders,
  removeCartId,
  revalidateCacheTag,
  setCartId,
} from "@lib/data/cookies"
import { getBaseURL, getRequestOrigin } from "@lib/util/env"
import {
  cartEventProperties,
  klaviyoEnabled,
  trackKlaviyoEvent,
} from "@lib/util/klaviyo"
import { type NextRequest, NextResponse } from "next/server"

/**
 * Where Mollie sends the buyer back after its payment page, with nothing but
 * the cart id we put in the redirect_url (see mollieSessionData).
 *
 * Mollie's webhook and this redirect race each other and either one may place
 * the order. Completing a cart that already became an order returns that
 * order, so this simply completes the cart: an order means the payment went
 * through, a cart means it did not (cancelled, expired or declined) and the
 * buyer goes back to the checkout to try again.
 *
 * /api is excluded from the region middleware, so this route builds the
 * region-prefixed URLs itself from the country it was given.
 *
 * The origin comes from getRequestOrigin, not req.nextUrl. On Railway the app
 * listens behind Railway's edge and req.nextUrl names the internal address,
 * which sent every buyer back from Mollie to localhost.
 */
export async function GET(req: NextRequest) {
  const origin = getRequestOrigin(req)
  const { searchParams } = req.nextUrl
  const cartId = searchParams.get("cart_id")
  const requested = searchParams.get("country")?.toLowerCase() ?? ""
  const countryCode = /^[a-z]{2}$/.test(requested) ? requested : "nl"

  if (!cartId) {
    return NextResponse.redirect(`${origin}/${countryCode}/cart`)
  }

  const result = await sdk.store.cart
    .complete(cartId, {}, await getAuthHeaders())
    .catch(() => null)

  if (result?.type === "order") {
    await revalidateCacheTag("carts")
    await revalidateCacheTag("orders")
    await removeCartId()

    const orderCountry =
      result.order.shipping_address?.country_code?.toLowerCase() ?? countryCode

    return NextResponse.redirect(
      `${origin}/${orderCountry}/order/confirmed/${result.order.id}`
    )
  }

  // Not paid. Keep the cart as the shopper's cart so the checkout shows it.
  await setCartId(cartId)
  await revalidateCacheTag("carts")
  await paymentFailedEvent(cartId, countryCode)

  return NextResponse.redirect(
    `${origin}/${countryCode}/checkout?step=review&payment=failed`
  )
}

/**
 * Tells Klaviyo the payment did not go through, so the abandoned checkout
 * email can say so (lib/util/klaviyo.ts). Here rather than in the page,
 * because this route is the one place that knows for certain.
 */
async function paymentFailedEvent(cartId: string, countryCode: string) {
  if (!klaviyoEnabled()) {
    return
  }
  const cart = await sdk.store.cart
    .retrieve(cartId, {}, await getAuthHeaders())
    .then(({ cart }) => cart)
    .catch(() => null)
  if (!cart?.email || !cart.items?.length) {
    return
  }
  const country =
    cart.shipping_address?.country_code?.toLowerCase() ?? countryCode
  const data = cartEventProperties(cart, getBaseURL(), country)
  await trackKlaviyoEvent({
    metric: "Checkout Payment Failed",
    email: cart.email,
    properties: data.properties,
    value: data.value,
    uniqueId: `${data.fingerprint(
      "Checkout Payment Failed",
      cart.email
    )}:${Date.now()}`,
  })
}
