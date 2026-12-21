"use client"

import { useParams } from "next/navigation"

import {
  paymentMethodNames,
  paymentMethodsText,
} from "@lib/util/payment-methods"

/**
 * The payment methods for the country in the url, for components that are
 * shared by /nl and /be and have no countryCode prop (header, footer, buy
 * box). See lib/util/payment-methods.ts.
 */
export const PaymentMethodsText = ({ joiner }: { joiner?: "en" | "of" }) => {
  const { countryCode } = useParams()
  return <>{paymentMethodsText(countryCode as string, joiner)}</>
}

export const PaymentMethodBadges = ({ className }: { className: string }) => {
  const { countryCode } = useParams()
  return (
    <>
      {paymentMethodNames(countryCode as string).map((m) => (
        <span key={m} className={className}>
          {m}
        </span>
      ))}
    </>
  )
}
