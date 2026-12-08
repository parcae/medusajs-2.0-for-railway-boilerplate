"use client"

import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import Image from "next/image"
import { useState } from "react"

import { convertToLocale } from "@lib/util/money"
import DiscountCode from "@modules/checkout/components/discount-code"
import ChevronDown from "@modules/common/icons/chevron-down"

const money = (cart: HttpTypes.StoreCart, amount?: number | null) =>
  convertToLocale({ amount: amount ?? 0, currency_code: cart.currency_code })

// A line's total as the shopper pays it. Some cart responses (the one after
// a return from Mollie among them) come without item.total, which showed a
// 2-pack as 0,00 next to a correct subtotal.
const lineTotal = (item: HttpTypes.StoreCartLineItem) =>
  item.total || (item.unit_price ?? 0) * (item.quantity ?? 0)

const Lines = ({ cart }: { cart: HttpTypes.StoreCart }) => (
  <div className="flex flex-col gap-y-6">
    <ul className="flex flex-col gap-y-4" data-testid="items-table">
      {[...(cart.items ?? [])]
        .sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? 1 : -1))
        .map((item) => (
          <li key={item.id} className="flex items-center gap-x-4">
            <div className="relative w-16 h-20 shrink-0 rounded-lg bg-brand-50 border border-brand-100">
              {item.thumbnail && (
                <Image
                  src={item.thumbnail}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover object-top rounded-lg"
                />
              )}
              <span className="absolute -top-2 -right-2 min-w-[1.25rem] h-5 px-1 rounded-full bg-brand-800 text-white text-xs font-semibold flex items-center justify-center">
                {item.quantity}
              </span>
            </div>
            <div className="flex-1 min-w-0 text-sm">
              <p className="font-medium leading-snug">{item.product_title}</p>
              <p className="text-brand-800/70">Maat: {item.variant_title}</p>
            </div>
            <span className="text-sm font-medium">
              {money(cart, lineTotal(item))}
            </span>
          </li>
        ))}
    </ul>

    <DiscountCode cart={cart as any} />

    <dl className="flex flex-col gap-y-2 text-sm">
      <div className="flex justify-between">
        <dt>Subtotaal</dt>
        <dd data-testid="cart-subtotal">{money(cart, cart.item_total)}</dd>
      </div>
      {!!cart.discount_total && (
        <div className="flex justify-between">
          <dt>Korting</dt>
          <dd data-testid="cart-discount">- {money(cart, cart.discount_total)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt>Verzending</dt>
        <dd data-testid="cart-shipping">
          {cart.shipping_methods?.length
            ? money(cart, cart.shipping_total)
            : "Volgt na je adres"}
        </dd>
      </div>
      <div className="flex justify-between items-baseline pt-3 mt-1 border-t border-brand-100">
        <dt className="text-base font-semibold">Totaal</dt>
        <dd className="text-right">
          <span className="text-xl font-bold" data-testid="cart-total">
            {money(cart, cart.total)}
          </span>
          <span className="block text-xs text-brand-800/70">
            incl. {money(cart, cart.tax_total)} btw
          </span>
        </dd>
      </div>
    </dl>
  </div>
)

/**
 * The order summary. On a phone it is a bar at the top that opens on tap, so
 * the form starts right away; on a desktop it is the column on the right.
 */
export default function Summary({ cart }: { cart: HttpTypes.StoreCart }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="small:hidden border-b border-brand-100 bg-cream -mx-6 px-6">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="w-full flex items-center justify-between py-4 text-sm"
        >
          <span className="flex items-center gap-x-1.5 text-brand-700 font-medium">
            {open ? "Verberg besteloverzicht" : "Toon besteloverzicht"}
            <ChevronDown
              size={16}
              className={clx("transition-transform", open && "rotate-180")}
            />
          </span>
          <span className="text-base font-bold">{money(cart, cart.total)}</span>
        </button>
        {open && (
          <div className="pb-6">
            <Lines cart={cart} />
          </div>
        )}
      </div>

      <aside className="hidden small:block">
        <div className="sticky top-8 rounded-2xl bg-cream border border-brand-100 p-8">
          <h2 className="text-lg font-semibold mb-6">Je bestelling</h2>
          <Lines cart={cart} />
        </div>
      </aside>
    </>
  )
}
