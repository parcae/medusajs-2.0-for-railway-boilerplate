import { HttpTypes } from "@medusajs/types"

import { convertToLocale } from "./money"

/**
 * Multipacks. Every shirt has a second option next to the size, "Pakket", with
 * one variant per size and pack. A pack variant draws its count from the
 * size's own stock (the variant's inventory item has required_quantity 2 or
 * 4), so a pack is a fixed price for a known number of shirts of one cut and
 * one size, not a cart discount. The prices therefore come from the variants,
 * as set in the admin; nothing here hard-codes them.
 */
export const PACK_OPTION = "Pakket"

const PACK_COUNTS: Record<string, number> = {
  "1 shirt": 1,
  "2-pack": 2,
  "4-pack": 4,
}

// Preselected on the product page: the step from one shirt to two is where the
// price per shirt drops most, and it is the offer the competition leads with.
export const DEFAULT_PACK = "2-pack"

// Same threshold as the price rule on both shipping options in the admin
// (item_total >= 50). Change both together.
export const FREE_SHIPPING_FROM = 50

export const isPackOption = (title?: string | null) =>
  (title ?? "").toLowerCase() === PACK_OPTION.toLowerCase()

export const packCount = (value?: string | null) =>
  PACK_COUNTS[value ?? ""] ?? (Number.parseInt(value ?? "", 10) || 1)

export const optionValue = (
  variant: HttpTypes.StoreProductVariant | undefined,
  matches: (title?: string | null) => boolean
) => variant?.options?.find((o) => matches(o.option?.title))?.value ?? undefined

export type PackPrice = {
  value: string
  count: number
  amount: number
  perShirt: number
  currency: string
  // What this pack saves against buying the same number of single shirts.
  saving: number
}

const priceOf = (v: HttpTypes.StoreProductVariant) =>
  (v as any).calculated_price?.calculated_amount as number | undefined

const currencyOf = (v: HttpTypes.StoreProductVariant) =>
  ((v as any).calculated_price?.currency_code as string | undefined) ?? "eur"

/**
 * The price of each pack for one product, or for several products together
 * (the homepage), cheapest variant per pack. Sorted by shirt count. Empty when
 * the products have no pack option, so callers can simply render nothing.
 */
export const packPrices = (
  products: HttpTypes.StoreProduct | HttpTypes.StoreProduct[]
): PackPrice[] => {
  const variants = (Array.isArray(products) ? products : [products]).flatMap(
    (p) => p.variants ?? []
  )
  const cheapest = new Map<string, HttpTypes.StoreProductVariant>()
  for (const v of variants) {
    const pack = optionValue(v, isPackOption)
    const amount = priceOf(v)
    if (!pack || amount === undefined) {
      continue
    }
    const current = cheapest.get(pack)
    if (!current || amount < (priceOf(current) ?? Infinity)) {
      cheapest.set(pack, v)
    }
  }

  const single = cheapest.get("1 shirt")
  const singleAmount = single ? priceOf(single) : undefined

  return [...cheapest.entries()]
    .map(([value, v]) => {
      const count = packCount(value)
      const amount = priceOf(v)!
      return {
        value,
        count,
        amount,
        perShirt: Math.round((amount / count) * 100) / 100,
        currency: currencyOf(v),
        saving:
          singleAmount !== undefined && count > 1
            ? Math.round((singleAmount * count - amount) * 100) / 100
            : 0,
      }
    })
    .sort((a, b) => a.count - b.count)
}

// Whole amounts without cents: "€ 50", not "€ 50,00" for the threshold.
export const money = (amount: number, currency = "eur") => {
  const whole = Number.isInteger(amount) ? 0 : undefined
  return convertToLocale({
    amount,
    currency_code: currency,
    minimumFractionDigits: whole,
    maximumFractionDigits: whole,
  })
}

export const packLabel = (count: number) =>
  count === 1 ? "1 shirt" : `${count} shirts`
