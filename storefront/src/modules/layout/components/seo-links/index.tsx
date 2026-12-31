"use client"

import { useParams, usePathname } from "next/navigation"

// Pages that differ per visitor or are not meant to be found in a search
// engine. They get no links, as the sitemap lists none of them either.
const PRIVATE = /^\/(account|cart|order|results|search|reset-password)(\/|$)/

// An ad angle variant (see lib/util/ad-angles.ts) is the same product page
// with another headline, so its links name the plain product page.
const AD_ANGLE = /^(\/products\/[^/]+)\/h\/[^/]+$/

// Later pages of the shop are served from their own path, see src/middleware.
const STORE_PAGE = /^(\/store)\/page\/[^/]+$/

/**
 * The tags that tell a search engine which URL a page is found under:
 *
 * - canonical: the page's own URL in its own country, without the query
 *   string. The same page is reached with utm tags, ?v_id= or ?sortBy=, and
 *   without this a search engine picks one of those itself. /be never points
 *   to /nl, which would take the Belgian page out of the index.
 * - hreflang: each page with its twin in the other country (nl-NL, nl-BE and
 *   x-default), the same set the sitemap gives. /nl and /be show the same
 *   Dutch pages, so without them a search engine sees duplicates. Each page
 *   names itself too, which hreflang requires for the pairing to count.
 *
 * Here for every page at once, so do not set alternates.canonical in a page's
 * metadata as well: two canonicals on one page can both be ignored.
 *
 * A client component only to read the pathname: it is still rendered on the
 * server, so the tags are in the HTML a crawler fetches. React hoists the
 * link elements into the document head.
 */
const SeoLinks = ({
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

  if (typeof countryCode !== "string") {
    return null
  }

  const path = pathname.startsWith(`/${countryCode}`)
    ? pathname.slice(countryCode.length + 1).replace(AD_ANGLE, "$1").replace(STORE_PAGE, "$1")
    : null
  if (path === null || PRIVATE.test(path)) {
    return null
  }

  const href = (code: string) => `${baseUrl}/${code}${path === "/" ? "" : path}`

  return (
    <>
      <link rel="canonical" href={href(countryCode)} />
      {/* One country has nothing to pair with. */}
      {countries.length > 1 && (
        <>
          {countries.map((code) => (
            <link
              key={code}
              rel="alternate"
              hrefLang={`nl-${code.toUpperCase()}`}
              href={href(code)}
            />
          ))}
          <link
            rel="alternate"
            hrefLang="x-default"
            href={href(defaultCountry)}
          />
        </>
      )}
    </>
  )
}

export default SeoLinks
