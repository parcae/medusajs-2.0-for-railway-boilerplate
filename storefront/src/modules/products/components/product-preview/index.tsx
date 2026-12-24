import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"
import { getProductsById } from "@lib/data/products"
import { AdAngle, productPath } from "@lib/util/ad-angles"
import { HttpTypes } from "@medusajs/types"
import { isSizeOption, sortSizes } from "@lib/util/sizes"
import { money, packPrices } from "@lib/util/packs"

export default async function ProductPreview({
  product,
  isFeatured,
  region,
  angle,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
  angle?: AdAngle
}) {
  const [pricedProduct] = await getProductsById({
    ids: [product.id!],
    regionId: region.id,
  })

  if (!pricedProduct) {
    return null
  }

  const { cheapestPrice } = getProductPrice({
    product: pricedProduct,
  })

  // The packs are on the card, not only on the product page: a shopper who
  // compares on price sees "2 voor" before leaving over the single price.
  const packs = packPrices(pricedProduct).filter((p) => p.count > 1)

  // Sizes on the card answer "is my size there?" before the click.
  const sizes = sortSizes(
    pricedProduct.options
      ?.find((o) => isSizeOption(o.title))
      ?.values?.map((v) => v.value) ?? []
  )

  return (
    <LocalizedClientLink
      href={productPath(product.handle!, angle)}
      className="group block"
    >
      <div data-testid="product-wrapper" className="flex flex-col gap-y-3">
        <div className="relative">
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            size="full"
            isFeatured={isFeatured}
            alt={product.title}
          />
          {packs.length > 0 && (
            <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-800 shadow-sm">
              Voordeelpacks
            </span>
          )}
        </div>
        <div className="flex flex-col gap-y-1">
          <h3
            className="font-sans text-sm small:text-base font-semibold leading-snug group-hover:text-brand-700"
            data-testid="product-title"
          >
            {product.title}
          </h3>
          {product.subtitle && (
            <p className="text-xs text-brand-800/70">{product.subtitle}</p>
          )}
          <div className="flex items-center gap-x-2 text-sm font-semibold">
            {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
          {packs.length > 0 && (
            <p
              className="text-xs small:text-sm font-semibold text-brand-700"
              data-testid="pack-prices"
            >
              {packs
                .map((p) => `${p.count} voor ${money(p.amount, p.currency)}`)
                .join(" · ")}
            </p>
          )}
          {sizes.length > 0 && (
            <p className="text-xs text-brand-800/70">
              Maten {sizes.join(" · ")}
            </p>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
