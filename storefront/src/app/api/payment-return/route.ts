import { sdk } from "@lib/config"
import {
  getAuthHeaders,
  removeCartId,
  revalidateCacheTag,
  setCartId,
} from "@lib/data/cookies"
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
 */
export async function GET(req: NextRequest) {
  const { origin, searchParams } = req.nextUrl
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

  return NextResponse.redirect(
    `${origin}/${countryCode}/checkout?step=review&payment=failed`
  )
}
