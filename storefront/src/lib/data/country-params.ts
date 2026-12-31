import { getProductsList } from "./products"
import { listRegions } from "./regions"

/**
 * One page per country, for a page to export as generateStaticParams:
 *
 *   export { countryParams as generateStaticParams } from "@lib/data/country-params"
 *
 * Without it Next renders a page under [countryCode] for every single request.
 * Only for pages that read no cookies, headers or searchParams. Not in the
 * layout, where it would also cover the cart, the account and the order pages:
 * Next would then try to prerender those and answer 500 when they read a
 * cookie (DYNAMIC_SERVER_USAGE).
 */
export async function countryParams() {
  const regions = await listRegions()

  return regions.flatMap((region) =>
    (region.countries ?? []).flatMap((country) =>
      country.iso_2 ? [{ countryCode: country.iso_2 }] : []
    )
  )
}

/** The same for a product page: every product in every country. */
export async function productParams() {
  const countries = await countryParams()
  const perCountry = await Promise.all(
    countries.map(async ({ countryCode }) => {
      const { response } = await getProductsList({
        countryCode,
        queryParams: { limit: 100 },
      })
      return response.products.map(({ handle }) => ({ countryCode, handle }))
    })
  )

  return perCountry.flat()
}
