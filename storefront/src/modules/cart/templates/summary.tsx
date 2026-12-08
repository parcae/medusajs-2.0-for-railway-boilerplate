"use client"

import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import FreeShipping from "@modules/cart/components/free-shipping"

type SummaryProps = {
  cart: HttpTypes.StoreCart & {
    promotions: HttpTypes.StorePromotion[]
  }
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-y-6">
      <h2 className="text-lg font-semibold">Overzicht</h2>
      <CartTotals totals={cart} />
      <FreeShipping
        itemTotal={cart.item_total ?? cart.subtotal ?? 0}
        currencyCode={cart.currency_code}
      />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
        className="h-14 w-full rounded-lg bg-brand-700 text-white text-base font-semibold hover:bg-brand-800 flex items-center justify-center"
      >
        Naar afrekenen
      </LocalizedClientLink>
      <DiscountCode cart={cart} />
    </div>
  )
}

export default Summary
