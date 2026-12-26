import { Metadata } from "next"

import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Wit bamboe T-shirt heren: slim fit en regular fit | Bamboo First",
  description: "Witte heren T-shirts van bamboevezel in slim fit en regular fit, met ronde hals of v-hals. Maten S t/m XXL, € 28,95.",
}

type Params = {
  searchParams: Promise<{
    page?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage({ searchParams, params }: Params) {
  const { page } = await searchParams
  const { countryCode } = await params

  return <StoreTemplate page={page} countryCode={countryCode} />
}
