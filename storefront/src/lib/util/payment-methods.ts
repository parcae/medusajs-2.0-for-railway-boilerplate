/**
 * The payment methods the site names outside the checkout (announcement bar,
 * hero, buy box, footer, FAQ, shipping page), per country and in the order
 * that country's shoppers look for them. A Dutch shopper has no use for
 * Bancontact and a Belgian one for iDEAL, so each country names only its own
 * methods. Keep this in step with the checkout, which offers the same methods
 * first (PREFERRED_METHODS in lib/constants.tsx).
 */
const PAYMENT_METHOD_NAMES: Record<string, string[]> = {
  nl: ["iDEAL", "PayPal"],
  be: ["Bancontact", "PayPal"],
}

export const paymentMethodNames = (countryCode?: string | null): string[] =>
  PAYMENT_METHOD_NAMES[countryCode?.toLowerCase() ?? ""] ??
  PAYMENT_METHOD_NAMES.nl

/** "iDEAL en PayPal" or "Bancontact en PayPal" ("of" for a choice). */
export const paymentMethodsText = (
  countryCode?: string | null,
  joiner: "en" | "of" = "en"
): string => {
  const names = paymentMethodNames(countryCode)
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} ${joiner} ${names[names.length - 1]}`
    : names[0]
}
