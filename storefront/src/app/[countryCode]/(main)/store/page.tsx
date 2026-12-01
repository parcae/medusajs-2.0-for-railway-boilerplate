import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Alle bamboe T-shirts voor heren | Bamboo First",
  description: "Witte heren T-shirts van bamboevezel in slim fit en regular fit, met ronde hals of v-hals. Maten S t/m XXL, € 28,95.",
}

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage({ searchParams, params }: Params) {
  const { sortBy, page } = await searchParams
  const { countryCode } = await params

  return <StoreTemplate sortBy={sortBy} page={page} countryCode={countryCode} />
}
