/**
 * The articles under /artikelen, newest first. The overview, the sitemap and
 * llms.txt are built from this list; the text of each one is its own page in
 * src/app/[countryCode]/(main)/artikelen/{slug}. Add both together.
 *
 * Each article answers one question a shopper types into a search engine or
 * asks an AI assistant. Every fact in it needs a source or our own
 * certificate behind it: no "antibacterieel" or "milieuvriendelijk" here.
 * The source goes in a code comment, not in the text: articles do not name or
 * link to other sites, and do not point to other products or fabrics to buy.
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
    "bamboo viscose compared with cotton on feel, moisture, warmth and production (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,ar_4:3,w_1200/f_auto/q_auto/v1796637447/bamboofirst/site/stof-close-up.jpg",
    alt: "Close-up van witte jersey van bamboeviscose en katoen",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const SHIRT_UNDER_ARTICLE: Article = {
  slug: "t-shirt-onder-overhemd",
  title: "T-shirt onder een overhemd: ronde hals of V-hals?",
  description:
    "Draag je het bovenste knoopje open, kies dan een V-hals. Lees welke hals, pasvorm en kleur T-shirt je onder een overhemd draagt.",
  summaryEn:
    "which neckline, fit and colour of T-shirt to wear under a dress shirt (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,ar_4:3,w_1200,g_auto/f_auto/q_auto/v1796637409/bamboofirst/model-v2/v-hals-regular-fit-2.jpg",
    alt: "Man in een wit bamboe T-shirt met V-hals",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const REAL_BAMBOO_ARTICLE: Article = {
  slug: "is-bamboe-shirt-echt-bamboe",
  title: "Is een bamboe shirt echt van bamboe?",
  description:
    "De grondstof is bamboe, de vezel heet viscose. Lees hoe bamboe een T-shirt wordt en waar je op let als je een bamboe shirt koopt.",
  summaryEn:
    "what bamboo viscose is, how bamboo becomes a T-shirt and what to check before buying (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_crop,w_1000,h_750,x_1300,y_900/f_auto/q_auto/v1796637447/bamboofirst/site/stof-close-up.jpg",
    alt: "Het breisel van witte jersey van dichtbij",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const STAINS_ARTICLE: Article = {
  slug: "gele-vlekken-wit-t-shirt",
  title: "Gele vlekken in een wit T-shirt: oorzaak en oplossing",
  description:
    "Gele okselvlekken ontstaan door zweet en deodorant samen. Zo haal je ze uit een wit T-shirt en zo voorkom je dat ze terugkomen.",
  summaryEn:
    "why white T-shirts get yellow underarm stains, how to remove and prevent them (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_crop,w_700,h_525,x_60,y_300/f_auto/q_auto/v1796636256/bamboofirst/packshots/ronde-hals-slim-fit.jpg",
    alt: "Mouw en oksel van een schoon wit T-shirt",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const WINTER_ARTICLE: Article = {
  slug: "bamboe-t-shirt-winter",
  title: "Een bamboe T-shirt in de winter: warm genoeg als onderlaag?",
  description:
    "Onder een trui of overhemd werkt een bamboe T-shirt goed als onderlaag. Lees hoe je laagjes draagt en waarom bamboe daarbij prettig zit.",
  summaryEn:
    "wearing a bamboo T-shirt as a base layer in winter (page in Dutch)",
  image: {
    src: "https://res.cloudinary.com/u9t3eaxv/image/upload/c_crop,w_1536,h_1152,x_0,y_384/c_limit,w_1200/f_auto/q_auto/bamboofirst/social/facebook-cover-winter-base-v2.jpg",
    alt: "Man in een wit T-shirt met een warme mok bij een raam met uitzicht op sneeuw",
  },
  published: "2026-12-26",
  updated: "2026-12-26",
}

export const ARTICLES: Article[] = [
  SHIRT_UNDER_ARTICLE,
  REAL_BAMBOO_ARTICLE,
  STAINS_ARTICLE,
  WINTER_ARTICLE,
  COTTON_ARTICLE,
]

export const articlePath = (article: Article) => `/artikelen/${article.slug}`

export const articleDate = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(iso)
  )
