import { Metadata } from "next"

import BrandHero from "@modules/home/components/brand-hero"
import UspBar from "@modules/home/components/usp-bar"
import WhyBamboo from "@modules/home/components/why-bamboo"
import Faq from "@modules/home/components/faq"
import ProductPreview from "@modules/products/components/product-preview"
import PackLadder from "@modules/home/components/pack-ladder"
import { packPrices } from "@lib/util/packs"
import { getCollectionByHandle } from "@lib/data/collections"
import { getProductsList } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getProductPrice } from "@lib/util/get-product-price"
import { getStoreName } from "@lib/util/env"
import { SHIRTS_COLLECTION } from "@lib/util/collections"
import { buildOrganizationStructuredData } from "@lib/util/store-structured-data"
import { toJsonLd } from "@lib/util/product-structured-data"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `${getStoreName()} | Bamboe T-shirts voor heren`,
  description:
    "Witte heren T-shirts van bamboevezel: zachter dan katoen, warm in de winter, koel in de zomer, stof getest volgens OEKO-TEX®. Slim fit en regular fit, ronde hals en v-hals, maten S t/m XXL.",
}

export default async function Home({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  // Products outside this collection (such as leftovers from the demo data)
  // stay off the homepage.
  const collection = await getCollectionByHandle(SHIRTS_COLLECTION)
  const { response } = await getProductsList({
    countryCode,
    queryParams: {
      limit: 8,
      ...(collection ? { collection_id: [collection.id] } : {}),
    },
  })
  const products = response.products

  const cheapest = products
    .map((p) => getProductPrice({ product: p }).cheapestPrice)
    .filter(Boolean)
    .sort((a, b) => a!.calculated_price_number - b!.calculated_price_number)[0]

  const packs = packPrices(products)

  return (
    <>
      {/* Who sells here, with the return policy, for search engines and AI
          assistants. See lib/util/store-structured-data.ts. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd(buildOrganizationStructuredData()),
        }}
      />
      <BrandHero
        image={products[0]?.thumbnail}
        fromPrice={cheapest?.calculated_price}
        packs={packs}
      />
      <UspBar />
      <PackLadder packs={packs} />

      {products.length > 0 && (
        <section
          id="collectie"
          className="scroll-mt-32 content-container py-16 small:py-24"
          data-testid="latest-products"
        >
          <div className="flex items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
                De collectie
              </p>
              <h2 className="text-3xl small:text-4xl font-bold">
                Kies jouw bamboe T-shirt
              </h2>
            </div>
          </div>
          <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-10">
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <WhyBamboo />
      <Faq countryCode={countryCode} />
    </>
  )
}
