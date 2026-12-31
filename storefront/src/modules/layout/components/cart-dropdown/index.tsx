"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { Button, clx } from "@medusajs/ui"
import { Minus, Plus, ShoppingBag, Spinner, XMark } from "@medusajs/icons"
import { usePathname, useRouter } from "next/navigation"
import { Fragment, useEffect, useRef, useState, useTransition } from "react"

import { updateLineItem } from "@lib/data/cart"
import {
  AddingItem,
  AddingState,
  CART_ADDING_EVENT,
  announceCartChange,
} from "@lib/util/cart-adding"
import { convertToLocale } from "@lib/util/money"
import { FREE_SHIPPING_FROM, SHIPPING_TO } from "@lib/util/packs"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { Icon } from "@modules/home/components/why-bamboo/icons"
import FreeShipping from "@modules/cart/components/free-shipping"

/**
 * The cart as a drawer that slides in from the right. It opens when the
 * shopper clicks the bag, by itself as soon as an add to cart starts (with the
 * new item marked as on its way until the server has it), and whenever the
 * number of items goes up some other way, so "added to cart" is confirmed
 * where the next step (checkout) is one click away. It does not open by itself
 * on the cart and checkout pages.
 */
const CartDropdown = ({
  cart: cartState,
}: {
  // undefined while the cart is still being fetched, null when there is none.
  cart: HttpTypes.StoreCart | null | undefined
}) => {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const totalItems =
    cartState?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0
  // null until the cart is known, so its arrival is not taken for an add.
  const previousTotal = useRef<number | null>(null)

  // The item on its way, and how many items there were when it set off. Once
  // the count is higher the cart has it, in the same render, so it never shows
  // twice.
  const [started, setStarted] = useState<{
    item: AddingItem
    before: number
  } | null>(null)
  const adding =
    started && totalItems <= started.before ? started.item : undefined

  useEffect(() => {
    if (cartState === undefined) return
    const known = previousTotal.current !== null
    const previous = previousTotal.current ?? 0
    const onCartOrCheckout =
      pathname.includes("/cart") || pathname.includes("/checkout")
    // An add that announced itself has already opened the drawer. A shopper
    // who closed it in the meantime does not get it back.
    if (known && totalItems > previous && !onCartOrCheckout && !started) {
      setOpen(true)
    }
    if (totalItems !== previous) {
      setStarted(null)
    }
    previousTotal.current = totalItems
  }, [cartState, totalItems, pathname, started])

  useEffect(() => {
    const onAdding = (event: Event) => {
      const state = (event as CustomEvent<AddingState>).detail
      if (state.status === "adding") {
        setStarted({ item: state.item, before: previousTotal.current ?? 0 })
        setOpen(true)
      } else {
        // The error shows at the button, which the drawer would cover.
        setStarted(null)
        setOpen(false)
      }
    }
    window.addEventListener(CART_ADDING_EVENT, onAdding)
    return () => window.removeEventListener(CART_ADDING_EVENT, onAdding)
  }, [])

  // Never leave the drawer waiting: should the new count not come through, it
  // falls back to the cart as it is known here.
  useEffect(() => {
    if (!started) return
    const timer = setTimeout(() => setStarted(null), 10000)
    return () => clearTimeout(timer)
  }, [started])

  // Close on navigation, e.g. after clicking a product in the drawer.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // item_total is what the items cost including tax, which is how prices are
  // shown in this store. Shipping is added in the checkout.
  const itemsTotal = cartState?.item_total ?? cartState?.subtotal ?? 0
  // The visitor's country is the first path segment (/nl/...); once an address
  // is set on the cart that wins.
  const countryCode = (
    cartState?.shipping_address?.country_code ??
    pathname.split("/")[1] ??
    ""
  ).toLowerCase()
  const shippingTo = SHIPPING_TO[countryCode]
  const shippingFree = itemsTotal >= FREE_SHIPPING_FROM
  const shippingCost = shippingTo ? (shippingFree ? 0 : shippingTo.price) : null
  const items = [...(cartState?.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )

  const addingToLine =
    adding && items.some((item) => item.variant_id === adding.variantId)
  const shownTotal = totalItems + (adding ? 1 : 0)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative flex p-2 rounded-full hover:bg-brand-50"
        data-testid="nav-cart-link"
        aria-label={`Winkelmand, ${totalItems} ${
          totalItems === 1 ? "artikel" : "artikelen"
        }`}
      >
        <ShoppingBag />
        {totalItems > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-400 text-brand-900 text-[11px] font-bold leading-[18px] text-center">
            {totalItems}
          </span>
        )}
      </button>

      <Transition show={open} as={Fragment}>
        <Dialog onClose={setOpen} className="relative z-[100]">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-brand-900/40" aria-hidden="true" />
          </TransitionChild>

          <div className="fixed inset-0 flex justify-end">
            <TransitionChild
              as={Fragment}
              enter="transform transition ease-out duration-300"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transform transition ease-in duration-200"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <DialogPanel
                className="w-full max-w-md h-full bg-white flex flex-col shadow-xl"
                data-testid="nav-cart-dropdown"
              >
                <div className="flex items-center justify-between px-6 h-16 border-b border-brand-100">
                  <DialogTitle className="font-display text-lg font-semibold">
                    Winkelmand {shownTotal > 0 && `(${shownTotal})`}
                  </DialogTitle>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="p-2 -mr-2 rounded-full hover:bg-brand-50"
                    aria-label="Winkelmand sluiten"
                  >
                    <XMark />
                  </button>
                </div>

                {items.length || adding ? (
                  <>
                    <ul className="flex-1 overflow-y-auto px-6 divide-y divide-brand-100">
                      {adding && !addingToLine && <AddingLine item={adding} />}
                      {items.map((item) => (
                        <li
                          className={clx(
                            "grid grid-cols-[88px_1fr] gap-x-4 py-5",
                            item.variant_id === adding?.variantId &&
                              "animate-pulse"
                          )}
                          key={item.id}
                          data-testid="cart-item"
                        >
                          <LocalizedClientLink
                            href={`/products/${item.variant?.product?.handle}`}
                          >
                            <Thumbnail
                              thumbnail={item.variant?.product?.thumbnail}
                              images={item.variant?.product?.images}
                              size="square"
                              alt={item.product_title ?? item.title}
                            />
                          </LocalizedClientLink>
                          <div className="flex flex-col gap-y-1 min-w-0">
                            <div className="flex items-start justify-between gap-x-3">
                              <LocalizedClientLink
                                href={`/products/${item.variant?.product?.handle}`}
                                className="text-sm font-medium leading-snug hover:text-brand-700"
                                data-testid="product-link"
                              >
                                {item.product_title ?? item.title}
                              </LocalizedClientLink>
                              <LineItemPrice item={item} style="tight" />
                            </div>
                            <div className="text-xs text-brand-800/70">
                              <LineItemOptions
                                variant={item.variant}
                                data-testid="cart-item-variant"
                                data-value={item.variant}
                              />
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <QuantityStepper
                                lineId={item.id}
                                quantity={item.quantity}
                              />
                              <DeleteButton
                                id={item.id}
                                data-testid="cart-item-remove-button"
                              >
                                Verwijderen
                              </DeleteButton>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* Kept to a few short rows so the item list keeps the
                        room, and an upsell or bundle offer can go at the end
                        of that list without pushing the button out of view. */}
                    {/* Not before the first item is really in the cart: there
                        is nothing to total or check out yet. */}
                    {cartState && items.length > 0 && (
                    <div className="border-t border-brand-100 px-6 pt-3 pb-4 flex flex-col gap-y-2.5 bg-cream">
                      <FreeShipping
                        itemTotal={itemsTotal}
                        currencyCode={cartState.currency_code}
                      />
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold">
                          Subtotaal{" "}
                          <span className="text-xs font-normal text-brand-800/70">
                            incl. btw{shippingTo ? "" : ", excl. verzending"}
                          </span>
                        </span>
                        <span
                          className="text-lg font-semibold"
                          data-testid="cart-subtotal"
                          data-value={itemsTotal}
                        >
                          {convertToLocale({
                            amount: itemsTotal,
                            currency_code: cartState.currency_code,
                          })}
                        </span>
                      </div>
                      {shippingTo && shippingCost !== null && (
                        <>
                          <div
                            className="flex items-baseline justify-between text-sm"
                            data-testid="cart-shipping"
                          >
                            <span>Verzending naar {shippingTo.name}</span>
                            <span
                              className={
                                shippingFree ? "font-semibold text-brand-700" : ""
                              }
                              data-value={shippingCost}
                            >
                              {shippingFree
                                ? "Gratis"
                                : convertToLocale({
                                    amount: shippingCost,
                                    currency_code: cartState.currency_code,
                                  })}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between border-t border-brand-100 pt-2">
                            <span className="text-sm font-semibold">Totaal</span>
                            <span
                              className="text-lg font-semibold"
                              data-testid="cart-total-with-shipping"
                            >
                              {convertToLocale({
                                amount: itemsTotal + shippingCost,
                                currency_code: cartState.currency_code,
                              })}
                            </span>
                          </div>
                        </>
                      )}
                      <LocalizedClientLink href="/checkout?step=address">
                        <Button
                          className="w-full h-12"
                          size="large"
                          data-testid="go-to-checkout-button"
                        >
                          Afrekenen
                        </Button>
                      </LocalizedClientLink>
                      <CartTrust />
                    </div>
                    )}
                  </>
                ) : cartState === undefined ? (
                  <div
                    className="flex-1 flex items-center justify-center text-brand-700"
                    role="status"
                    aria-label="Winkelmand laden"
                  >
                    <Spinner className="animate-spin" />
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col gap-y-4 items-center justify-center px-6 text-center">
                    <span className="flex items-center justify-center w-14 h-14 rounded-full bg-brand-50 text-brand-700">
                      <ShoppingBag />
                    </span>
                    <p className="font-display text-lg font-semibold">
                      Je winkelmand is nog leeg
                    </p>
                    <p className="text-sm text-brand-800/70">
                      Ontdek onze bamboe T-shirts: zacht, warm in de winter en
                      koel in de zomer.
                    </p>
                    <LocalizedClientLink href="/store">
                      <Button size="large">Bekijk de shirts</Button>
                    </LocalizedClientLink>
                  </div>
                )}
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

/**
 * Reassurance at the moment of paying, in one line under the button. Facts
 * only; keep them in step with the product page (buy-box-trust).
 */
const CART_TRUST = [
  { icon: "lock", label: "Veilig betalen" },
  { icon: "return", label: "14 dagen bedenktijd" },
  { icon: "truck", label: "Track & trace" },
] as const

const CartTrust = () => (
  <ul className="flex items-center justify-between text-[11px] text-brand-800/80">
    {CART_TRUST.map((item) => (
      <li key={item.label} className="flex items-center gap-x-1">
        <Icon name={item.icon} className="w-3.5 h-3.5 text-brand-600" />
        {item.label}
      </li>
    ))}
  </ul>
)

/**
 * The item that is being added, until the server's version of the line takes
 * its place. No quantity or remove buttons: there is no line yet to act on.
 */
const AddingLine = ({ item }: { item: AddingItem }) => (
  <li
    className="grid grid-cols-[88px_1fr] gap-x-4 py-5"
    data-testid="cart-item-adding"
  >
    <Thumbnail thumbnail={item.thumbnail} size="square" alt={item.title} />
    <div className="flex flex-col gap-y-1 min-w-0">
      <div className="flex items-start justify-between gap-x-3">
        <span className="text-sm font-medium leading-snug">{item.title}</span>
        {item.price && <span>{item.price}</span>}
      </div>
      <span className="text-xs text-brand-800/70">{item.options}</span>
      <span
        className="mt-2 flex items-center gap-x-2 text-sm text-brand-700"
        role="status"
      >
        <Spinner className="animate-spin" />
        Wordt toegevoegd
      </span>
    </div>
  </li>
)

const QuantityStepper = ({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) => {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [limit, setLimit] = useState(false)
  const [, startTransition] = useTransition()

  // A refused increase is almost always stock running out; say so instead of
  // the plus silently doing nothing.
  const change = async (next: number) => {
    if (next < 1 || pending) {
      return
    }
    setPending(true)
    setLimit(false)
    await updateLineItem({ lineId, quantity: next })
      .then(() => {
        announceCartChange()
        startTransition(() => router.refresh())
      })
      .catch(() => setLimit(next > quantity))
      .finally(() => setPending(false))
  }

  return (
    <div className="flex flex-col items-start gap-y-1">
      <div
        className="inline-flex items-center border border-brand-200 rounded-full"
        data-testid="cart-item-quantity"
        data-value={quantity}
      >
        <button
          type="button"
          onClick={() => change(quantity - 1)}
          disabled={quantity <= 1 || pending}
          className="p-1.5 disabled:opacity-30"
          aria-label="Eén minder"
        >
          <Minus />
        </button>
        <span className="w-6 text-center text-sm tabular-nums">{quantity}</span>
        <button
          type="button"
          onClick={() => change(quantity + 1)}
          disabled={pending}
          className="p-1.5 disabled:opacity-30"
          aria-label="Eén meer"
        >
          <Plus />
        </button>
      </div>
      {limit && (
        <span className="text-xs text-brand-800/80" role="status">
          Meer is er niet op voorraad
        </span>
      )}
    </div>
  )
}

export default CartDropdown
