import { existsSync } from "node:fs"
import { join } from "node:path"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import Wrapper from "@modules/checkout/components/payment-wrapper"
import OnePageCheckout from "@modules/checkout/templates/one-page"
import { retrieveCart } from "@lib/data/cart"
import { getCustomer } from "@lib/data/customer"
import { listCartShippingMethods } from "@lib/data/fulfillment"
import { shippingOptionsForCart } from "@lib/util/packs"
import { listCartPaymentMethods, listMollieMethods } from "@lib/data/payment"

export const metadata: Metadata = {
  title: "Afrekenen",
}

// Card brand logos shown next to Creditcard, in this order, for each file
// present in public/payment-icons (see the README there). Mollie's own card
// icon is used until they are added.
const CARD_BRANDS = ["visa", "mastercard", "maestro", "amex"]
const cardBrandLogos = CARD_BRANDS.filter((brand) =>
  existsSync(join(process.cwd(), "public", "payment-icons", `${brand}.svg`))
).map((brand) => ({ brand, src: `/payment-icons/${brand}.svg` }))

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

  const [customer, shippingOptions, paymentMethods, mollieMethods] =
    await Promise.all([
      getCustomer(),
      listCartShippingMethods(cart.id),
      listCartPaymentMethods(cart.region?.id ?? ""),
      // The delivery country in the form, which the cart follows, decides
      // which methods Mollie offers (Bancontact for Belgium).
      listMollieMethods(
        cart.shipping_address?.country_code ?? countryCode,
        cart.currency_code,
        cart.total ?? 0
      ),
    ])

  return (
    <Wrapper cart={cart}>
      <OnePageCheckout
        cart={cart}
        customer={customer}
        shippingOptions={shippingOptionsForCart(shippingOptions ?? [], cart)}
        paymentMethods={paymentMethods ?? []}
        mollieMethods={mollieMethods}
        cardBrandLogos={cardBrandLogos}
        countryCode={countryCode}
      />
    </Wrapper>
  )
}
