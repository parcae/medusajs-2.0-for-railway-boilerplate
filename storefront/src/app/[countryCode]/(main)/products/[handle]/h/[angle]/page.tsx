import { Metadata } from "next"
import { notFound } from "next/navigation"

import { adAngle } from "@lib/util/ad-angles"
import {
  productMetadata,
  renderProductPage,
} from "@modules/products/templates/product-page"

/**
 * The product page with the top matching one ad angle. Visitors never see this
 * path: the middleware rewrites /products/{handle}?h={angle} to it. Rendered
 * on the first visit and then cached like the product page itself, so no list
 * of handles times angles is built ahead.
 */
type Props = {
  params: Promise<{ countryCode: string; handle: string; angle: string }>
}

export async function generateStaticParams() {
  return []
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
