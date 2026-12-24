import Product from "../product-preview"
import { getRegion } from "@lib/data/regions"
import { getProductsList } from "@lib/data/products"
import { AdAngle } from "@lib/util/ad-angles"
import { HttpTypes } from "@medusajs/types"

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
  angle?: AdAngle
}

export default async function RelatedProducts({
  product,
  countryCode,
  angle,
}: RelatedProductsProps) {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  // edit this function to define your related products logic
  const queryParams: HttpTypes.StoreProductListParams = {}
  queryParams.region_id = region.id
  if (product.collection_id) {
    queryParams.collection_id = [product.collection_id]
  }
  // The list endpoint filters by tag id, not by tag value.
  const tagIds = product.tags?.map((t) => t.id).filter(Boolean) as
    | string[]
    | undefined
  if (tagIds?.length) {
    queryParams.tag_id = tagIds
  }
  queryParams.is_giftcard = false

  const products = await getProductsList({
    queryParams,
    countryCode,
  }).then(({ response }) => {
    return response.products.filter(
      (responseProduct) => responseProduct.id !== product.id
    )
  })

  if (!products.length) {
    return null
  }

  return (
    <div>
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
          Meer bamboe
        </p>
        <h2 className="text-3xl font-bold">Bekijk ook de andere modellen</h2>
      </div>

      <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10">
        {products.map((product) => (
          <li key={product.id}>
            {region && <Product region={region} product={product} angle={angle} />}
          </li>
        ))}
      </ul>
    </div>
  )
}
