import { clx } from "@medusajs/ui"

import { getProductPrice } from "@lib/util/get-product-price"
import { FREE_SHIPPING_FROM, money } from "@lib/util/packs"
import { HttpTypes } from "@medusajs/types"

export default function ProductPrice({
  product,
  variant,
  count,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  // Shirts in the chosen pack, to show the price per shirt.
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
    <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
      <span
        className={clx("text-3xl font-bold font-display", {
          "text-red-700": selectedPrice.price_type === "sale",
        })}
      >
        {!variant && (
          <span className="text-base font-semibold mr-1">Vanaf</span>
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
      <span className="text-xs text-brand-800/70">incl. btw</span>
      {variant && (count ?? 1) > 1 && (
        <span className="text-sm font-semibold text-brand-700">
          {money(
            Math.round((selectedPrice.calculated_price_number / count!) * 100) /
              100,
            selectedPrice.currency_code
          )}{" "}
          per shirt
        </span>
      )}
      {/* Shipping said up front, so the checkout holds no surprise: the
          threshold is the price rule on the shipping options. */}
      <span className="basis-full text-sm text-brand-800/80">
        {variant && selectedPrice.calculated_price_number >= FREE_SHIPPING_FROM
          ? "Gratis verzending"
          : `+ verzending, gratis vanaf ${money(FREE_SHIPPING_FROM)}`}
      </span>
    </div>
  )
}
