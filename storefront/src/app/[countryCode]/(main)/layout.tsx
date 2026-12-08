import { Metadata } from "next"

import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import { getBaseURL } from "@lib/util/env"
import { defaultCountryCode } from "@lib/data/catalogue"
import { listRegions } from "@lib/data/regions"
import HreflangLinks from "@modules/layout/components/hreflang-links"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

// The homepage, product pages and store listing are prerendered at build. With
// no revalidate they kept showing the catalogue as it was at the last deploy:
// products published in the admin stayed invisible and deleted ones stayed
// online until the next redeploy. Every page under this layout is now rebuilt
// in the background at most a minute after a visit finds it stale. Pages that
// read cookies (cart, account, checkout) are dynamic anyway and unaffected.
export const revalidate = 60

export default async function PageLayout(props: { children: React.ReactNode }) {
  const regions = await listRegions().catch(() => null)
  const countries = Array.from(
    new Set(
      (regions ?? [])
        .flatMap((region) => region.countries?.map((c) => c.iso_2) ?? [])
        .filter((code): code is string => Boolean(code))
    )
  )
  const defaultCountry = defaultCountryCode(regions)

  return (
    <>
      {defaultCountry && (
        <HreflangLinks
          countries={countries}
          defaultCountry={defaultCountry}
          baseUrl={getBaseURL().replace(/\/+$/, "")}
        />
      )}
      <Nav />
      {props.children}
      <Footer />
    </>
  )
}
