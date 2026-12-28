import { clx } from "@medusajs/ui"

import { getProductPrice } from "@lib/util/get-product-price"
import { packLabel } from "@lib/util/packs"
import { HttpTypes } from "@medusajs/types"

export default function ProductPrice({
  product,
  variant,
  count,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  // Shirts in the chosen pack.
  count?: number
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return <div className="block w-32 h-9 bg-brand-50 animate-pulse rounded" />
  }

  return (
    <div className="flex items-baseline flex-wrap gap-x-2 gap-y-1">
      <span
        className={clx("text-xl font-semibold font-display", {
          "text-red-700": selectedPrice.price_type === "sale",
        })}
      >
        {!variant && (
          <span className="text-base font-medium mr-1">Vanaf</span>
        )}
        <span
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {selectedPrice.calculated_price}
        </span>
      </span>
      {selectedPrice.price_type === "sale" && (
        <>
          <span
            className="line-through text-brand-800/60"
            data-testid="original-product-price"
            data-value={selectedPrice.original_price_number}
          >
            {selectedPrice.original_price}
          </span>
          <span className="rounded bg-red-700 px-2 py-0.5 text-xs font-bold text-white">
            -{selectedPrice.percentage_diff}%
          </span>
        </>
      )}
      {/* The count next to the price, or € 77,95 reads as the price of one
          shirt. The price per shirt is in the pack tiles and the shipping
          costs are under the button, so neither is repeated here. */}
      {variant && !!count && (
        <span className="text-base text-brand-800" data-testid="price-count">
          voor {packLabel(count)}
        </span>
      )}
    </div>
  )
}
