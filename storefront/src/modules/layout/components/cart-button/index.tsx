"use client"

import { HttpTypes } from "@medusajs/types"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"

import { CART_CHANGED_EVENT } from "@lib/util/cart-adding"

import CartDropdown from "../cart-dropdown"

/**
 * The bag in the header, which fetches the cart from the browser.
 *
 * It used to be read on the server, in the layout every page shares. That
 * takes a cookie, and one cookie makes Next render the whole page anew for
 * every visitor. The pages are now the same for everyone and only this part is
 * personal.
 *
 * Reads again on every navigation (an order just placed empties the cart) and
 * whenever a cart write announces itself.
 */
const CartButton = () => {
  // undefined until the first answer: not known yet is not the same as empty.
  const [cart, setCart] = useState<HttpTypes.StoreCart | null | undefined>(
    undefined
  )
  const latest = useRef(0)

  const load = useCallback(async () => {
    const request = ++latest.current
    const next = await fetch("/api/cart", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((body) => body.cart as HttpTypes.StoreCart | null)
      .catch(() => undefined)

    // An answer overtaken by a later request may predate the last write.
    if (request !== latest.current) {
      return
    }
    // A failed read keeps the cart that was already showing.
    setCart((current) => (next === undefined ? current ?? null : next))
  }, [])

  const pathname = usePathname()
  useEffect(() => {
    load()
  }, [load, pathname])

  useEffect(() => {
    window.addEventListener(CART_CHANGED_EVENT, load)
    return () => window.removeEventListener(CART_CHANGED_EVENT, load)
  }, [load])

  return <CartDropdown cart={cart} />
}

export default CartButton
