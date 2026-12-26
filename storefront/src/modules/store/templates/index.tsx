import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import ShirtGuide from "@modules/store/components/shirt-guide"

import PaginatedProducts from "./paginated-products"

// No sort control here or on a collection, at the owner's request: with four
// shirts at one price there is nothing to sort.
const StoreTemplate = ({
  page,
  countryCode,
}: {
  page?: string
  countryCode: string
}) => {
  const pageNumber = page ? parseInt(page) : 1

  return (
    <>
      <div
        className="content-container py-10 small:py-14"
        data-testid="category-container"
      >
        <h1
          className="text-3xl small:text-4xl font-bold leading-tight"
          data-testid="store-page-title"
        >
          Bamboe T-shirts voor heren
        </h1>
        <p className="mt-3 mb-10 max-w-2xl text-brand-800/80">
          Witte basisshirts van zachte viscose uit bamboe, in slim fit en
          regular fit, met ronde hals of V-hals.
        </p>
        <Suspense fallback={<SkeletonProductGrid />}>
          <PaginatedProducts
            page={pageNumber}
            countryCode={countryCode}
            fullWidth
          />
        </Suspense>
      </div>
      <Suspense>
        <ShirtGuide countryCode={countryCode} />
      </Suspense>
    </>
  )
}

export default StoreTemplate
