import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ModelSwitcher from "@modules/products/components/model-switcher"
import ProductActions from "@modules/products/components/product-actions"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo, {
  ProductHighlights,
} from "@modules/products/templates/product-info"
import ProductReviews from "@modules/products/components/reviews"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import UspBar from "@modules/home/components/usp-bar"
import WhyBamboo from "@modules/home/components/why-bamboo"
import Faq from "@modules/home/components/faq"
import { notFound } from "next/navigation"
import ProductActionsWrapper from "./product-actions-wrapper"
import AngleHero from "@modules/products/components/angle-hero"
import { AdAngle } from "@lib/util/ad-angles"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  // Set when the visitor came in through an ad with ?h=<angle>.
  angle?: AdAngle
}

// An angle that sells a feeling leads with a model photo; the packshot then
// moves to second place. Photos from bamboofirst/model-* in the image library.
const orderImages = (
  images: HttpTypes.StoreProductImage[],
  angle?: AdAngle
) => {
  if (angle?.leadImage !== "model") {
    return images
  }
  const lead = images.findIndex((i) => /\/model[^/]*\//.test(i.url ?? ""))
  return lead > 0
    ? [images[lead], ...images.filter((_, i) => i !== lead)]
    : images
}

/**
 * Photos left, buy box right and sticky on desktop; on a phone the photos come
 * first and the buy box straight after, with the sticky add to cart bar once
 * it scrolls away. The buy box holds only what a decision needs: title, price,
 * three benefits, cut, size, stock, button and reassurance. Everything else
 * (details, why bamboo, questions, the other cuts) follows below.
 *
 * A phone leaves out the benefit bar and the other cuts: "Waarom bamboe" comes
 * straight after and says the same, and the cuts are choices in the buy box.
 */
const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  angle,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const highlights = <ProductHighlights />

  return (
    <>
      {angle && <AngleHero angle={angle} product={product} />}
      <div
        className="content-container grid grid-cols-1 small:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-12 large:gap-x-16 gap-y-6 pt-0 small:pt-8 pb-12"
        data-testid="product-container"
      >
        <div className="w-full small:col-start-1 small:row-start-1">
          <ImageGallery
            images={orderImages(product?.images || [], angle)}
            productTitle={product?.title}
          />
        </div>

        {/* On desktop the buy box spans both rows and sticks while the photos
            and details scroll past; it is short enough to fit any screen. */}
        <div className="small:row-span-2 small:col-start-2 small:row-start-1">
          <div className="flex flex-col gap-y-1.5 small:sticky small:top-32">
            <ProductInfo product={product} />
            <Suspense
              fallback={
                <ProductActions
                  disabled={true}
                  product={product}
                  region={region}
                  highlights={highlights}
                  preferredPack={angle?.pack}
                />
              }
            >
              <ProductActionsWrapper
                id={product.id}
                region={region}
                highlights={highlights}
                preferredPack={angle?.pack}
                modelSwitcher={
                  <Suspense fallback={null}>
                    <ModelSwitcher
                      product={product}
                      countryCode={countryCode}
                      angle={angle}
                    />
                  </Suspense>
                }
              />
            </Suspense>
          </div>
        </div>

        <div className="small:col-start-1 small:row-start-2">
          <ProductTabs product={product} />
        </div>
      </div>

      <div className="hidden small:block">
        <UspBar />
      </div>
      <WhyBamboo />

      <ProductReviews />

      <div
        className="content-container hidden small:block small:py-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts
            product={product}
            countryCode={countryCode}
            angle={angle}
          />
        </Suspense>
      </div>

      <Faq countryCode={countryCode} />
    </>
  )
}

export default ProductTemplate
