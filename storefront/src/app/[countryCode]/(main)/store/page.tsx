import { Metadata } from "next"

import StoreTemplate from "@modules/store/templates"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: "Wit bamboe T-shirt heren: slim fit en regular fit | Bamboo First",
  description: "Witte heren T-shirts van bamboevezel in slim fit en regular fit, met ronde hals of v-hals. Maten S t/m XXL, € 28,95.",
}

type Params = {
  params: Promise<{
    countryCode: string
  }>
}

// Reads no searchParams, which would render the page anew for every visitor.
// The middleware serves /store?page=2 from ./page/[page].
export default async function StorePage({ params }: Params) {
  const { countryCode } = await params

  return <StoreTemplate countryCode={countryCode} />
}
