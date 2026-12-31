import { Metadata } from "next"

import {
  productMetadata,
  renderProductPage,
} from "@modules/products/templates/product-page"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

export { productParams as generateStaticParams } from "@lib/data/country-params"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, countryCode } = await params
  return productMetadata(countryCode, handle)
}

export default async function ProductPage({ params }: Props) {
  const { handle, countryCode } = await params
  return renderProductPage(countryCode, handle)
}
