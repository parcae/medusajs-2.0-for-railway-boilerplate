/**
 * Ad angles. Every Meta ad leads with one promise (warmth, freshness, a gift
 * for him) and links to the product page with ?h=<angle>. The top of that page
 * then repeats the ad's promise, so a visitor recognises in the first seconds
 * what they clicked on. Everything below the fold stays the same for all.
 *
 * The middleware rewrites ?h=<angle> to /products/<handle>/h/<angle>, a
 * statically cached variant of the page, so the headline is in the first HTML
 * and never flashes from the default to the angle after load. Only the keys
 * below are accepted: free text from a URL never ends up on the page.
 *
 * This file is imported by the middleware, which runs on the Edge, so it must
 * stay free of Node and React imports.
 */

export const AD_ANGLES = [
  "warm",
  "koel",
  "fris",
  "zacht",
  "cadeau",
  "duurzaam",
] as const

export type AdAngleKey = (typeof AD_ANGLES)[number]

// Mirrors IconName in modules/home/components/why-bamboo/icons, repeated here
// so the middleware does not pull a React module into the Edge bundle.
type AngleIcon = "thermo" | "fresh" | "feather" | "leaf" | "skin" | "drop"

export type AdAngle = {
  key: AdAngleKey
  // Small line above the headline.
  kicker: string
  // The ad's promise, in the ad's own words.
  headline: string
  sub: string
  // Shown first among the three benefits in the buy box.
  highlight: { icon: AngleIcon; text: string }
  // Which photo leads: the model for a feeling, the packshot for the product.
  leadImage: "model" | "packshot"
  // The scene from the ad itself, shown first in the gallery so the page opens
  // on the picture the visitor just tapped. Without it, leadImage decides.
  image?: string
  // Pack preselected in the buy box; without it the shop default (2-pack).
  pack?: string
  // A line under the headline that disappears by itself after `until`.
  deadline?: { until: string; text: string }
}

const ANGLES: Record<AdAngleKey, AdAngle> = {
  warm: {
    key: "warm",
    kicker: "Voor koude dagen",
    headline: "Het shirt dat warm houdt zonder klam te worden",
    sub: "Bamboevezel houdt een warme luchtlaag vast en voert vocht af. Ideaal onder je trui of overhemd.",
    highlight: {
      icon: "thermo",
      text: "Isolerend: houdt een warme luchtlaag vast, ideaal onder een trui",
    },
    leadImage: "model",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_auto,h_1750,w_1400/f_auto/q_auto/v1796934421/bamboofirst/ads/scenes/warm.jpg",
  },
  koel: {
    key: "koel",
    kicker: "Voor warme dagen",
    headline: "Het shirt dat koel blijft als het warm is",
    sub: "Bamboe voert warmte en vocht sneller af dan katoen. Nooit meer een plakkerig shirt.",
    highlight: {
      icon: "thermo",
      text: "Verkoelend: voert warmte en vocht sneller af dan katoen",
    },
    leadImage: "model",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_auto,h_1750,w_1400/f_auto/q_auto/v1796935279/bamboofirst/ads/scenes/koel.jpg",
  },
  fris: {
    key: "fris",
    kicker: "Ook na een lange dag",
    headline: "Fris van ochtend tot avond",
    sub: "Bamboe neemt vocht snel op en laat het weer verdampen, en remt geurvormende bacteriën.",
    highlight: { icon: "drop", text: "Neemt vocht snel op en remt geurtjes" },
    leadImage: "model",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_auto,h_1750,w_1400/f_auto/q_auto/v1796934450/bamboofirst/ads/scenes/fris.jpg",
  },
  zacht: {
    key: "zacht",
    kicker: "Voel het verschil",
    headline: "Zachter dan elk katoenen shirt dat je hebt",
    sub: "De gladde, ronde bamboevezel voelt zijdezacht op je huid. Eén keer dragen en je wilt niet meer terug.",
    highlight: { icon: "feather", text: "Zijdezacht: gladder dan katoen" },
    leadImage: "model",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_auto,h_1750,w_1400/f_auto/q_auto/v1796934473/bamboofirst/ads/scenes/zacht.jpg",
  },
  cadeau: {
    key: "cadeau",
    kicker: "Cadeautip voor hem",
    headline: "Een cadeau dat hij écht elke dag draagt",
    sub: "Zijdezacht, fris en warm in de winter. Het witte shirt waar hij niet meer zonder wil.",
    highlight: { icon: "skin", text: "Een cadeau dat hij elke dag gebruikt" },
    leadImage: "packshot",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_south,h_1750,w_1400/f_auto/q_auto/v1796934493/bamboofirst/ads/scenes/cadeau.jpg",
    pack: "2-pack",
    // Last order day for delivery before Christmas. Check against the carrier
    // cut-off every year; the line hides itself the moment this passes.
    deadline: {
      until: "2026-12-21T23:59:00+01:00",
      text: "Besteld vóór 21 december = vóór kerst in huis",
    },
  },
  duurzaam: {
    key: "duurzaam",
    kicker: "Bewust basics kopen",
    headline: "Een witte basic met een kleinere voetafdruk",
    sub: "Bamboe groeit snel en heeft weinig water nodig. Gemengd met biologisch katoen, in een shirt dat lang meegaat.",
    highlight: { icon: "leaf", text: "Bamboe groeit snel met weinig water" },
    leadImage: "packshot",
    image:
      "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,g_auto,h_1750,w_1400/f_auto/q_auto/v1796935278/bamboofirst/ads/scenes/duurzaam.jpg",
  },
}

export const isAdAngle = (value?: string | null): value is AdAngleKey =>
  !!value && (AD_ANGLES as readonly string[]).includes(value)

export const adAngle = (value?: string | null): AdAngle | undefined =>
  isAdAngle(value) ? ANGLES[value] : undefined

export const activeDeadline = (angle?: AdAngle, now = new Date()) =>
  angle?.deadline && now < new Date(angle.deadline.until)
    ? angle.deadline.text
    : undefined
