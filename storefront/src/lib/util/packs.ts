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

// What shipping costs per country below the threshold, for display before the
// checkout asks for an address. These mirror the shipping options in the admin
// (the same amounts sit in the FAQ, the product tabs and llms.txt), so change
// them together. A country not listed here shows no shipping line.
//
// `deliveryDays` is the time in working days from the order to the doormat, for
// items in stock. /shipping, the stock line on the product page and the product
// JSON-LD all read it from here.
export const SHIPPING_TO: Record<
  string,
  { name: string; price: number; deliveryDays: [number, number] }
> = {
  nl: { name: "Nederland", price: 4.95, deliveryDays: [1, 2] },
  be: { name: "België", price: 6.95, deliveryDays: [1, 2] },
}

// In-stock orders leave within this many working days (/shipping). Part of
// `deliveryDays`, not on top of it.
export const HANDLING_DAYS: [number, number] = [0, 1]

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

// Two shirts fit a PostNL letterbox parcel; three or more go as a parcel:
// DHL in the Netherlands (DHL For You is cheaper there for small parcels),
// PostNL in Belgium.
export const MAX_SHIRTS_LETTERBOX = 2

/**
 * Shirts in the cart, counting a pack as its number of shirts. The line item
 * keeps the variant title, "M / 4-pack" for a pack and "M" for a single.
 */
export const shirtsInCart = (cart: HttpTypes.StoreCart) =>
  (cart.items ?? []).reduce((sum, item) => {
    const pack = (item.variant_title ?? "")
      .split("/")
      .map((part) => part.trim())
      .find((part) => part in PACK_COUNTS)
    return sum + (item.quantity ?? 0) * packCount(pack)
  }, 0)

const isLetterbox = (o: HttpTypes.StoreCartShippingOption) =>
  /brievenbus/i.test(((o as any).type?.code ?? "") + " " + (o.name ?? ""))

/**
 * Medusa cannot hide a shipping option by what is in the cart; it only prices
 * by item total. So the storefront chooses, per country (the API only returns
 * the options of the cart's country): up to two shirts the letterbox parcel,
 * from three the parcel (DHL in the Netherlands, PostNL in Belgium). Options
 * that are neither pass through, and nothing is hidden when that would leave
 * none.
 */
const isParcel = (o: HttpTypes.StoreCartShippingOption) =>
  !isLetterbox(o) && /pakket-(nl|be)$/i.test((o as any).type?.code ?? "")

export const shippingOptionsForCart = (
  options: HttpTypes.StoreCartShippingOption[],
  cart: HttpTypes.StoreCart
) => {
  if (!options.some(isLetterbox) || !options.some(isParcel)) {
    return options
  }
  const fitsLetterbox = shirtsInCart(cart) <= MAX_SHIRTS_LETTERBOX
  const filtered = options.filter((o) =>
    isLetterbox(o) ? fitsLetterbox : isParcel(o) ? !fitsLetterbox : true
  )
  return filtered.length ? filtered : options
}
