import { enrichLineItems, retrieveCart } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"

/**
 * The visitor's own cart, for the bag in the header. The header fetches it from
 * the browser so that the pages themselves hold nothing personal and can be
 * prerendered. See modules/layout/components/cart-button.
 *
 * The cart id comes from the httpOnly cookie and never from the request, so
 * this only ever answers with the caller's own cart.
 */
export async function GET() {
  const cart = await retrieveCart()

  if (cart?.items?.length) {
    cart.items = (await enrichLineItems(
      cart.items,
      cart.region_id!
    )) as HttpTypes.StoreCartLineItem[]
  }

  return Response.json(
    { cart },
    { headers: { "Cache-Control": "private, no-store" } }
  )
}
