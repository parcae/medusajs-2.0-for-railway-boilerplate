import { HttpTypes } from "@medusajs/types"

import { COMPOSITION } from "./origin"
import { getStoreName } from "./env"
import { money, packPrices } from "./packs"

/**
 * What every shirt in the shop has in common, for the product feeds and the
 * product JSON-LD. Medusa has no field for gender or age group, and colour is
 * not an option while everything is white. Google requires all three for
 * clothing, and without gender an item is not eligible for free listings.
 *
 * These apply to the whole catalogue. A colour option on a product ("Kleur")
 * wins over COLOR, but the first product that is not a men's shirt of this
 * fabric needs its own values here before it goes on sale.
 */
export const APPAREL = {
  color: "Wit",
  gender: "male",
  ageGroup: "adult",
  // Google's notation: the main fibre first, at most two more, no percentages.
  feedMaterial: "viscose/katoen/elastaan",
  material: COMPOSITION,
}

export const isColorOption = (title?: string | null) =>
  /^(colou?r|kleur)$/i.test(title ?? "")

/**
 * The search result text of a product page. The cut comes from the title and
 * the prices from the variants, so both follow the admin. A product whose
 * title names no neckline or fit gets the first paragraph of its description.
 */
export const productMetaDescription = (product: HttpTypes.StoreProduct) => {
  const neck = product.title.match(/ronde hals|v-hals/i)?.[0].toLowerCase()
  const fit = product.title.match(/(slim|regular) fit/i)?.[0].toLowerCase()
  if (!neck || !fit) {
    return product.description?.split("\n")[0].trim() || product.title
  }

  const packs = packPrices(product)
  const single = packs.find((pack) => pack.count === 1)
  const double = packs.find((pack) => pack.count === 2)
  const prices = [
    single && money(single.amount, single.currency),
    double && `2 voor ${money(double.amount, double.currency)}`,
  ].filter(Boolean)

  return [
    `Wit bamboe T-shirt voor heren met ${neck}, ${fit}.`,
    "Zacht en ademend, stof getest volgens OEKO-TEX®.",
    `Maten S t/m XXL${prices.length ? `, ${prices.join(" of ")}` : ""}.`,
  ].join(" ")
}

export const collectionMetaDescription = (title: string) =>
  `${title} van ${getStoreName()}: wit, in slim fit en regular fit, met ronde hals of v-hals. Maten S t/m XXL, los of voordelig per 2 of 4.`
