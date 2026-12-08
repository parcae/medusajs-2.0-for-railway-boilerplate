"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    item_total?: number | null
    item_subtotal?: number | null
    tax_total?: number | null
    shipping_total?: number | null
    shipping_subtotal?: number | null
    shipping_methods?: unknown[] | null
    discount_total?: number | null
    gift_card_total?: number | null
    currency_code: string
  }
}

/**
 * Totals as a Dutch or Belgian shopper reads them: every amount including
 * btw, with the btw named once under the total, the same as the checkout
 * summary. The upstream layout listed amounts excluding tax and then added
 * the tax, so a 28,95 shirt showed as a 23,93 subtotal on the cart page.
 */
const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const {
    currency_code,
    total,
    item_total,
    item_subtotal,
    tax_total,
    shipping_total,
    shipping_subtotal,
    shipping_methods,
    discount_total,
    gift_card_total,
  } = totals
  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code })
  // A cart before the checkout has no delivery yet; an order always has one.
  const hasShipping = shipping_methods ? shipping_methods.length > 0 : true

  return (
    <div className="flex flex-col gap-y-2 text-sm text-brand-900">
      <div className="flex items-center justify-between">
        <span>Subtotaal</span>
        <span data-testid="cart-subtotal" data-value={item_total ?? item_subtotal ?? 0}>
          {money(item_total ?? item_subtotal)}
        </span>
      </div>
      {!!discount_total && (
        <div className="flex items-center justify-between">
          <span>Korting</span>
          <span
            className="text-brand-700"
            data-testid="cart-discount"
            data-value={discount_total || 0}
          >
            - {money(discount_total)}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <span>Verzending</span>
        <span
          data-testid="cart-shipping"
          data-value={shipping_total ?? shipping_subtotal ?? 0}
        >
          {hasShipping
            ? money(shipping_total ?? shipping_subtotal)
            : "Volgt bij afrekenen"}
        </span>
      </div>
      {!!gift_card_total && (
        <div className="flex items-center justify-between">
          <span>Cadeaukaart</span>
          <span
            className="text-brand-700"
            data-testid="cart-gift-card-amount"
            data-value={gift_card_total || 0}
          >
            - {money(gift_card_total)}
          </span>
        </div>
      )}
      <div className="flex items-baseline justify-between pt-3 mt-1 border-t border-brand-100">
        <span className="text-base font-semibold">Totaal</span>
        <span className="text-right">
          <span
            className="block text-xl font-bold"
            data-testid="cart-total"
            data-value={total || 0}
          >
            {money(total)}
          </span>
          <span className="block text-xs text-brand-800/70" data-testid="cart-taxes">
            incl. {money(tax_total)} btw
          </span>
        </span>
      </div>
    </div>
  )
}

export default CartTotals
