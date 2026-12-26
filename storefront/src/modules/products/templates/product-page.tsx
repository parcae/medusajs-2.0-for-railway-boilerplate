import { Metadata } from "next"
import { notFound } from "next/navigation"

import ProductTemplate from "@modules/products/templates"
import { getRegion } from "@lib/data/regions"
import { getProductByHandle } from "@lib/data/products"
import { getBaseURL, getStoreName } from "@lib/util/env"
import { AdAngle } from "@lib/util/ad-angles"
import { productMetaDescription } from "@lib/util/apparel"
import {
  buildProductStructuredData,
  toJsonLd,
} from "@lib/util/product-structured-data"

/**
 * The product page, shared by /products/[handle] and its ad angle variants at
 * /products/[handle]/h/[angle] (see lib/util/ad-angles.ts).
 */

/**
 * Absolute, because JSON-LD and the Markdown alternate are read by machines
 * that never resolve a relative URL against the page.
 */
export const productUrl = (countryCode: string, handle: string) =>
  `${getBaseURL().replace(/\/+$/, "")}/${countryCode}/products/${handle}`

export async function productMetadata(
  countryCode: string,
  handle: string,
  angle?: AdAngle
): Promise<Metadata> {
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  const product = await getProductByHandle(handle, region.id)

  if (!product) {
    notFound()
  }

  const description = productMetaDescription(product)

  return {
    title: `${product.title} | ${getStoreName()}`,
    description,
    openGraph: {
      title: `${product.title} | ${getStoreName()}`,
      description,
      images: product.thumbnail ? [product.thumbnail] : [],
    },
    // The same product as Markdown, see products/[handle]/markdown.
    alternates: {
      types: { "text/markdown": `${productUrl(countryCode, handle)}.md` },
    },
    // An angle variant is the same product page with another headline, so
    // search engines index only the plain one. Its canonical, like that of
    // every page, comes from modules/layout/components/seo-links.
    ...(angle && { robots: { index: false, follow: true } }),
  }
}

export async function renderProductPage(
  countryCode: string,
  handle: string,
  angle?: AdAngle
) {
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  const pricedProduct = await getProductByHandle(handle, region.id)
  if (!pricedProduct) {
    notFound()
  }

  const structuredData = buildProductStructuredData({
    product: pricedProduct,
    region,
    productUrl: productUrl(countryCode, handle),
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <ProductTemplate
        product={pricedProduct}
        region={region}
        countryCode={countryCode}
        angle={angle}
      />
    </>
  )
}
