import { HttpTypes } from "@medusajs/types"

/**
 * A GTIN only if it is one: 8, 12, 13 or 14 digits with a valid check digit.
 * Google and OpenAI reject an item whose GTIN fails the check, and a missing one
 * merely costs ranking, so an invalid value in the admin is left out rather
 * than passed on.
 */
const validGtin = (value?: string | null): string | undefined => {
  const digits = (value ?? "").replace(/[\s-]/g, "")
  if (!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(digits) || /^0+$/.test(digits)) {
    return undefined
  }
  const sum = digits
    .slice(0, -1)
    .split("")
    .reverse()
    .reduce((acc, digit, i) => acc + Number(digit) * (i % 2 === 0 ? 3 : 1), 0)
  return (10 - (sum % 10)) % 10 === Number(digits[digits.length - 1])
    ? digits
    : undefined
}

/** The variant's GTIN from whichever barcode field holds a valid one. */
export const variantGtin = (variant: HttpTypes.StoreProductVariant) =>
  validGtin(variant.ean) ??
  validGtin(variant.upc) ??
  validGtin(variant.barcode)
