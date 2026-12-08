"use client"

import { useParams, usePathname } from "next/navigation"

// Pages that differ per visitor or are not meant to be found in a search
// engine. They get no alternates, as the sitemap lists none of them either.
const PRIVATE = /^\/(account|cart|order|results|search|reset-password)(\/|$)/

/**
 * The hreflang tags that pair each page with its twin in the other country
 * (nl-NL, nl-BE and x-default), the same set the sitemap gives. /nl and /be
 * show the same Dutch pages, so without them a search engine sees duplicates
 * and picks one at random.
 *
 * A client component only to read the pathname: it is still rendered on the
 * server, so the tags are in the HTML a crawler fetches. React hoists the
 * link elements into the document head. Each page names itself too, which
 * hreflang requires for the pairing to count.
 */
const HreflangLinks = ({
  countries,
  defaultCountry,
  baseUrl,
}: {
  countries: string[]
  defaultCountry: string
  baseUrl: string
}) => {
  const { countryCode } = useParams()
  const pathname = usePathname()

  // One country has nothing to pair with.
  if (countries.length < 2 || typeof countryCode !== "string") {
    return null
  }

  const path = pathname.startsWith(`/${countryCode}`)
    ? pathname.slice(countryCode.length + 1)
    : null
  if (path === null || PRIVATE.test(path)) {
    return null
  }

  const href = (code: string) => `${baseUrl}/${code}${path === "/" ? "" : path}`

  return (
    <>
      {countries.map((code) => (
        <link
          key={code}
          rel="alternate"
          hrefLang={`nl-${code.toUpperCase()}`}
          href={href(code)}
        />
      ))}
      <link rel="alternate" hrefLang="x-default" href={href(defaultCountry)} />
    </>
  )
}

export default HreflangLinks
