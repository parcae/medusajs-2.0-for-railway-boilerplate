/**
 * Tells the cart drawer that an add to cart has started, before the server has
 * answered. The write takes half a second to over a second (Medusa checks the
 * stock and recalculates the cart), and until then a click seemed to do
 * nothing. The product page and the drawer sit in different parts of the tree
 * (page and layout), so this goes through an event on window.
 */
export type AddingItem = {
  variantId: string
  title: string
  options: string
  price?: string
  thumbnail?: string | null
}

export type AddingState =
  | { status: "adding"; item: AddingItem }
  | { status: "failed" }

export const CART_ADDING_EVENT = "bf:cart-adding"

export const announceAdding = (state: AddingState) =>
  window.dispatchEvent(
    new CustomEvent<AddingState>(CART_ADDING_EVENT, { detail: state })
  )

/**
 * Tells the bag in the header to read the cart again. Every component that
 * changes the cart from the browser calls this once the server has answered.
 */
export const CART_CHANGED_EVENT = "bf:cart-changed"

export const announceCartChange = () =>
  window.dispatchEvent(new Event(CART_CHANGED_EVENT))
