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
    title: "iDEAL, Bancontact en meer",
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
 *
 * `method` is the Mollie method the buyer picked in our checkout. The backend
 * (src/modules/mollie-payment) creates the payment for that method, so Mollie
 * opens it directly; without one Mollie shows its own method page.
 */
export const mollieSessionData = (
  cart: {
    id: string
    shipping_address?: { country_code?: string | null } | null
  },
  method?: string
) => {
  const countryCode = cart.shipping_address?.country_code?.toLowerCase() || "nl"
  const params = new URLSearchParams({
    provider: "mollie",
    cart_id: cart.id,
    country: countryCode,
  })

  return {
    redirect_url: `${window.location.origin}/api/payment-return?${params}`,
    locale: countryCode === "be" ? "nl_BE" : "nl_NL",
    ...(method ? { mollie_method: method } : {}),
  }
}

// The methods each country's shoppers look for first, in that order. The rest
// follow in the order Mollie gives them.
const PREFERRED_METHODS: Record<string, string[]> = {
  be: ["bancontact", "paypal", "creditcard", "kbc", "belfius"],
  nl: ["ideal", "paypal", "creditcard"],
}

// Methods that only work with a bank account in one country. Mollie lists
// them for every billing country (Bancontact came up in Dutch checkouts), so
// they are offered only when the delivery country is theirs. iDEAL (Wero in
// Mollie) needs a Dutch bank account, so it is NL only.
const COUNTRY_ONLY_METHODS: Record<string, string> = {
  ideal: "nl",
  bancontact: "be",
  kbc: "be",
  belfius: "be",
}

// Mollie's own names where they read oddly in a Dutch checkout: Mollie calls
// the card method "Kaart".
const METHOD_LABELS: Record<string, string> = {
  creditcard: "Creditcard",
}

/**
 * Mollie's methods for the delivery country: other countries' local methods
 * left out, and the ones that country's shoppers expect first.
 */
export const orderMollieMethods = <
  T extends { id: string; description: string }
>(
  methods: T[],
  countryCode?: string | null
): T[] => {
  const country = countryCode?.toLowerCase() ?? ""
  const preferred = PREFERRED_METHODS[country] ?? []
  const rank = (id: string) => {
    const i = preferred.indexOf(id)
    return i === -1 ? preferred.length : i
  }
  return methods
    .filter((m) => (COUNTRY_ONLY_METHODS[m.id] ?? country) === country)
    .map((m, i) => ({ m, i }))
    .sort((a, b) => rank(a.m.id) - rank(b.m.id) || a.i - b.i)
    .map(({ m }) => ({ ...m, description: METHOD_LABELS[m.id] ?? m.description }))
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
