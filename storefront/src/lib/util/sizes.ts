// Clothing sizes in the order a shopper reads them. Medusa returns option
// values in creation order, which put L before M and S on the product page.
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL"]

export const sizeRank = (size?: string | null) => {
  const i = SIZE_ORDER.indexOf((size ?? "").toUpperCase())
  return i === -1 ? SIZE_ORDER.length : i
}

export const sortSizes = <T extends string | null | undefined>(sizes: T[]) =>
  [...sizes].sort((a, b) => sizeRank(a) - sizeRank(b))

export const isSizeOption = (title?: string | null) =>
  ["maat", "size"].includes((title ?? "").toLowerCase())
