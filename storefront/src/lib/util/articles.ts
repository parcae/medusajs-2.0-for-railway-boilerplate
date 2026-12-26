/**
 * The articles under /artikelen, newest first. The overview, the sitemap and
 * llms.txt are built from this list; the text of each one is its own page in
 * src/app/[countryCode]/(main)/artikelen/{slug}. Add both together.
 *
 * Each article answers one question a shopper types into a search engine or
 * asks an AI assistant. Every fact in it needs a source or our own
 * certificate behind it: no "antibacterieel" or "milieuvriendelijk" here.
 */
export type Article = {
  slug: string
  // The page heading and the title in search results.
  title: string
  description: string
  // What llms.txt says about it, in English like the rest of that file.
  summaryEn: string
  image: { src: string; alt: string }
  // ISO dates. Change `updated` when the text changes, not on a deploy.
  published: string
  updated: string
}

export const COTTON_ARTICLE: Article = {
  slug: "bamboe-of-katoen-t-shirt",
  title: "Bamboe of katoen: welk T-shirt kies je?",
  description:
    "Bamboe voelt gladder en laat lucht en vocht makkelijker door, katoen is steviger en vaak goedkoper. Lees wanneer je welke stof kiest.",
  summaryEn:
    "bamboo viscose compared with cotton on feel, moisture, warmth and production, with sources (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,ar_4:3,w_1200/f_auto/q_auto/v1796637447/bamboofirst/site/stof-close-up.jpg",
    alt: "Close-up van witte jersey van bamboeviscose en katoen",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const ARTICLES: Article[] = [COTTON_ARTICLE]

export const articlePath = (article: Article) => `/artikelen/${article.slug}`

export const articleDate = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(iso)
  )
