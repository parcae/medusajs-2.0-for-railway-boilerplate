import { Metadata } from "next"
import { notFound } from "next/navigation"

import Wrapper from "@modules/checkout/components/payment-wrapper"
import OnePageCheckout from "@modules/checkout/templates/one-page"
import { retrieveCart } from "@lib/data/cart"
import { getCustomer } from "@lib/data/customer"
import { listCartShippingMethods } from "@lib/data/fulfillment"
import { shippingOptionsForCart } from "@lib/util/packs"
import { listCartPaymentMethods } from "@lib/data/payment"

export const metadata: Metadata = {
  title: "Afrekenen",
}

export default async function Checkout({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params
  const cart = await retrieveCart()
  if (!cart || !cart.items?.length) {
    return notFound()
  }

  const [customer, shippingOptions, paymentMethods] = await Promise.all([
    getCustomer(),
    listCartShippingMethods(cart.id),
    listCartPaymentMethods(cart.region?.id ?? ""),
  ])

  return (
    <Wrapper cart={cart}>
      <OnePageCheckout
        cart={cart}
        customer={customer}
        shippingOptions={shippingOptionsForCart(shippingOptions ?? [], cart)}
        paymentMethods={paymentMethods ?? []}
        countryCode={countryCode}
      />
    </Wrapper>
  )
}
