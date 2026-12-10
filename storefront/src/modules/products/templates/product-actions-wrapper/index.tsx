import { getProductsById } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProductActions from "@modules/products/components/product-actions"

/**
 * Fetches real time pricing for a product and renders the product actions component.
 */
export default async function ProductActionsWrapper({
  id,
  region,
  highlights,
  modelSwitcher,
  preferredPack,
}: {
  id: string
  region: HttpTypes.StoreRegion
  highlights?: React.ReactNode
  modelSwitcher?: React.ReactNode
  preferredPack?: string
}) {
  const [product] = await getProductsById({
    ids: [id],
    regionId: region.id,
  })

  if (!product) {
    return null
  }

  return (
    <ProductActions
      product={product}
      region={region}
      highlights={highlights}
      modelSwitcher={modelSwitcher}
      preferredPack={preferredPack}
    />
  )
}
