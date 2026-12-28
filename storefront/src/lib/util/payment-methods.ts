/**
 * The payment methods the site names outside the checkout (announcement bar,
 * hero, buy box, footer, FAQ, shipping page), per country and in the order
 * that country's shoppers look for them. A Dutch shopper has no use for
 * Bancontact and a Belgian one for iDEAL, so each country names only its own
 * methods. Card comes last: it works for everyone, but costs the shop the most. Keep this in step with the checkout, which offers the same methods
 * first (PREFERRED_METHODS in lib/constants.tsx).
 */
const PAYMENT_METHOD_NAMES: Record<string, string[]> = {
  nl: ["iDEAL", "PayPal", "Creditcard"],
  be: ["Bancontact", "PayPal", "Creditcard"],
}

export const paymentMethodNames = (countryCode?: string | null): string[] =>
  PAYMENT_METHOD_NAMES[countryCode?.toLowerCase() ?? ""] ??
  PAYMENT_METHOD_NAMES.nl

/** "iDEAL, PayPal en creditcard", or with "of" for a choice. */
export const paymentMethodsText = (
  countryCode?: string | null,
  joiner: "en" | "of" = "en"
): string => {
  // In a sentence the card is a common noun; the others are brand names.
  const names = paymentMethodNames(countryCode).map((n) =>
    n === "Creditcard" ? "creditcard" : n
  )
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} ${joiner} ${names[names.length - 1]}`
    : names[0]
}
