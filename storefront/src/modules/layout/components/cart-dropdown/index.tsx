"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { Button } from "@medusajs/ui"
import { Minus, Plus, ShoppingBag, XMark } from "@medusajs/icons"
import { usePathname, useRouter } from "next/navigation"
import { Fragment, useEffect, useRef, useState, useTransition } from "react"

import { updateLineItem } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { Icon } from "@modules/home/components/why-bamboo/icons"

/**
 * The cart as a drawer that slides in from the right. It opens when the
 * shopper clicks the bag and by itself whenever the number of items goes up,
 * so "added to cart" is confirmed where the next step (checkout) is one click
 * away. It does not open on the cart and checkout pages.
 */
const CartDropdown = ({
  cart: cartState,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const totalItems =
    cartState?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0
  const previousTotal = useRef<number>(totalItems)

  useEffect(() => {
    const onCartOrCheckout =
      pathname.includes("/cart") || pathname.includes("/checkout")
    if (totalItems > previousTotal.current && !onCartOrCheckout) {
      setOpen(true)
    }
    previousTotal.current = totalItems
  }, [totalItems, pathname])

  // Close on navigation, e.g. after clicking a product in the drawer.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // item_total is what the items cost including tax, which is how prices are
  // shown in this store. Shipping is added in the checkout.
  const itemsTotal = cartState?.item_total ?? cartState?.subtotal ?? 0
  const items = [...(cartState?.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )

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
                    Winkelmand {totalItems > 0 && `(${totalItems})`}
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

                {items.length ? (
                  <>
                    <ul className="flex-1 overflow-y-auto px-6 divide-y divide-brand-100">
                      {items.map((item) => (
                        <li
                          className="grid grid-cols-[88px_1fr] gap-x-4 py-5"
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

                    <div className="border-t border-brand-100 px-6 py-5 flex flex-col gap-y-3 bg-cream">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Subtotaal</span>
                        <span
                          className="text-lg font-semibold"
                          data-testid="cart-subtotal"
                          data-value={itemsTotal}
                        >
                          {convertToLocale({
                            amount: itemsTotal,
                            currency_code: cartState!.currency_code,
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-brand-800/70">
                        Inclusief btw. Verzendkosten zie je bij het afrekenen.
                      </p>
                      <LocalizedClientLink href="/checkout?step=address">
                        <Button
                          className="w-full"
                          size="large"
                          data-testid="go-to-checkout-button"
                        >
                          Afrekenen
                        </Button>
                      </LocalizedClientLink>
                      <LocalizedClientLink
                        href="/cart"
                        className="text-center text-sm underline text-brand-700 hover:text-brand-800"
                        data-testid="go-to-cart-button"
                      >
                        Bekijk winkelmand
                      </LocalizedClientLink>

                      <CartTrust />
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col gap-y-4 items-center justify-center px-6 text-center">
                    <span className="flex items-center justify-center w-14 h-14 rounded-full bg-brand-50 text-brand-700">
                      <ShoppingBag />
                    </span>
                    <p className="font-display text-lg font-semibold">
                      Je winkelmand is nog leeg
                    </p>
                    <p className="text-sm text-brand-800/70">
                      Ontdek onze bamboe T-shirts: zacht, verkoelend en fris.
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
 * Reassurance at the moment of paying: how payment is handled, the right to
 * withdraw, shipping, and a real address to ask questions. All facts; keep
 * them in step with the product page (buy-box-trust) and the policy pages.
 */
const CartTrust = () => (
  <div className="mt-1 flex flex-col gap-y-3 border-t border-brand-100 pt-4">
    <ul className="grid grid-cols-1 gap-y-2 text-xs text-brand-900/90">
      <li className="flex items-center gap-x-2">
        <Icon name="lock" className="w-4 h-4 text-brand-600" />
        Veilig betalen via Mollie, met iDEAL of Bancontact
      </li>
      <li className="flex items-center gap-x-2">
        <Icon name="return" className="w-4 h-4 text-brand-600" />
        14 dagen bedenktijd na ontvangst
      </li>
      <li className="flex items-center gap-x-2">
        <Icon name="truck" className="w-4 h-4 text-brand-600" />
        Verzending NL € 4,95 · BE € 5,95, met track & trace
      </li>
    </ul>
    <p className="text-xs text-brand-800/70">
      Vragen? Mail{" "}
      <a
        href="mailto:hallo@bamboofirst.com"
        className="underline text-brand-700"
      >
        hallo@bamboofirst.com
      </a>
    </p>
  </div>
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
  const [, startTransition] = useTransition()

  const change = async (next: number) => {
    if (next < 1 || pending) {
      return
    }
    setPending(true)
    await updateLineItem({ lineId, quantity: next })
      .then(() => startTransition(() => router.refresh()))
      .catch(() => null)
      .finally(() => setPending(false))
  }

  return (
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
  )
}

export default CartDropdown
