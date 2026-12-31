import { notFound } from "next/navigation"

import { countryParams } from "@lib/data/country-params"
import { getProductsList } from "@lib/data/products"
import StoreTemplate from "@modules/store/templates"
import { PRODUCT_LIMIT } from "@modules/store/templates/paginated-products"

export { metadata } from "../../page"

/**
 * /store?page=2, with the page number in the path so that it can be cached.
 * Visitors never see this path: the middleware rewrites to it. Built ahead for
 * the same reason as the ad angle variants of a product page.
 */
type Params = {
  params: Promise<{ countryCode: string; page: string }>
}

export async function generateStaticParams() {
  const countries = await countryParams()
  const perCountry = await Promise.all(
    countries.map(async ({ countryCode }) => {
      const { response } = await getProductsList({ countryCode })
      const pages = Math.max(1, Math.ceil(response.count / PRODUCT_LIMIT))
      return Array.from({ length: pages }, (_, i) => ({
        countryCode,
        page: String(i + 1),
      }))
    })
  )

  return perCountry.flat()
}

export default async function StoreLaterPage({ params }: Params) {
  const { countryCode, page } = await params

  if (!/^[1-9]\d{0,3}$/.test(page)) {
    notFound()
  }

  return <StoreTemplate page={page} countryCode={countryCode} />
}
