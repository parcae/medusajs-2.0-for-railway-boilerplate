import React from "react"
import { CreditCard } from "@medusajs/icons"

import Ideal from "@modules/common/icons/ideal"
import Bancontact from "@modules/common/icons/bancontact"
import PayPal from "@modules/common/icons/paypal"

/* Map of payment provider_id to their title and icon. Add in any payment providers you want to use. */
export const paymentInfoMap: Record<
  string,
  { title: string; icon: React.JSX.Element }
> = {
  pp_stripe_stripe: {
    title: "Credit card",
    icon: <CreditCard />,
  },
  "pp_stripe-ideal_stripe": {
    title: "iDeal",
    icon: <Ideal />,
  },
  "pp_stripe-bancontact_stripe": {
    title: "Bancontact",
    icon: <Bancontact />,
  },
  pp_paypal_paypal: {
    title: "PayPal",
    icon: <PayPal />,
  },
  pp_mollie_mollie: {
    title: "iDEAL, Bancontact of creditcard",
    icon: <Ideal />,
  },
  pp_system_default: {
    title: "Testbetaling",
    icon: <CreditCard />,
  },
  // Add more payment providers here
}

// This only checks if it is native stripe for card payments, it ignores the other stripe-based providers
export const isStripe = (providerId?: string) => {
  return providerId?.startsWith("pp_stripe_")
}
export const isPaypal = (providerId?: string) => {
  return providerId?.startsWith("pp_paypal")
}
export const isManual = (providerId?: string) => {
  return providerId?.startsWith("pp_system_default")
}
export const isMollie = (providerId?: string) => {
  return providerId?.startsWith("pp_mollie_")
}

/**
 * Session input for a Mollie payment. Mollie sends the buyer back to
 * redirect_url after paying (or giving up), where /api/payment-return places
 * the order; the webhook places it too if the buyer never comes back. Built in
 * the browser because the return address must be the storefront's own origin.
 */
export const mollieSessionData = (cart: {
  id: string
  shipping_address?: { country_code?: string | null } | null
}) => {
  const countryCode = cart.shipping_address?.country_code?.toLowerCase() || "nl"
  const params = new URLSearchParams({
    provider: "mollie",
    cart_id: cart.id,
    country: countryCode,
  })

  return {
    redirect_url: `${window.location.origin}/api/payment-return?${params}`,
    locale: countryCode === "be" ? "nl_BE" : "nl_NL",
  }
}

// Add currencies that don't need to be divided by 100
export const noDivisionCurrencies = [
  "krw",
  "jpy",
  "vnd",
  "clp",
  "pyg",
  "xaf",
  "xof",
  "bif",
  "djf",
  "gnf",
  "kmf",
  "mga",
  "rwf",
  "xpf",
  "htg",
  "vuv",
  "xag",
  "xdr",
  "xau",
]
