import { Metadata } from "next"
import { notFound } from "next/navigation"

import { productParams } from "@lib/data/country-params"
import { AD_ANGLES, adAngle } from "@lib/util/ad-angles"
import {
  productMetadata,
  renderProductPage,
} from "@modules/products/templates/product-page"

/**
 * The product page with the top matching one ad angle. Visitors never see this
 * path: the middleware rewrites /products/{handle}?h={angle} to it.
 *
 * Every product and angle is built ahead, on purpose. Next caches a page behind
 * a middleware rewrite only when the build made it: one rendered on the first
 * visit is rendered again on every visit after it. These are the pages the ads
 * pay for. A product added since the last deploy works, only slower.
 */
type Props = {
  params: Promise<{ countryCode: string; handle: string; angle: string }>
}

export async function generateStaticParams() {
  const products = await productParams()

  return products.flatMap((product) =>
    AD_ANGLES.map((angle) => ({ ...product, angle }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, countryCode, angle } = await params
  const found = adAngle(angle)
  if (!found) {
    notFound()
  }
  return productMetadata(countryCode, handle, found)
}

export default async function ProductAnglePage({ params }: Props) {
  const { handle, countryCode, angle } = await params
  const found = adAngle(angle)
  if (!found) {
    notFound()
  }
  return renderProductPage(countryCode, handle, found)
}
