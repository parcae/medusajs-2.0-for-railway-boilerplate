import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"
import { getProductsById } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { isSizeOption, sortSizes } from "@lib/util/sizes"

export default async function ProductPreview({
  product,
  isFeatured,
  region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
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

  // Sizes on the card answer "is my size there?" before the click.
  const sizes = sortSizes(
    pricedProduct.options
      ?.find((o) => isSizeOption(o.title))
      ?.values?.map((v) => v.value) ?? []
  )

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group block"
    >
      <div data-testid="product-wrapper" className="flex flex-col gap-y-3">
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="full"
          isFeatured={isFeatured}
          alt={product.title}
        />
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
