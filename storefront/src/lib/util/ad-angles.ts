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
  "4-pack",
  "overhemd",
  "voor-hem",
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
  // Pack preselected in the buy box, with its price repeated under the
  // headline; without it the shop default (2-pack) and no price line.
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
  },
  // For the ad that opens on the shirt the visitor has now: yellowed armpits
  // and greyed white after ten washes. The page names that problem in the ad's
  // words, but does not promise that this shirt stays white: there is no wash
  // test to back that up. What it does claim is about moisture and feel.
  fris: {
    key: "fris",
    kicker: "Herken je dit?",
    headline: "Je witte shirt na 10 wasbeurten? Gele oksels. Grauw wit.",
    sub: "En klam na een lange werkdag. Tijd voor een nieuw wit shirt, nu van bamboe: gladder dan katoen en frisser na een lange dag.",
    highlight: {
      icon: "drop",
      text: "Neemt vocht snel op: minder klam na een lange dag",
    },
    leadImage: "model",
    pack: "2-pack",
  },
  zacht: {
    key: "zacht",
    kicker: "Voel het verschil",
    headline: "Zachter dan elk katoenen shirt dat je hebt",
    sub: "De gladde, ronde bamboevezel voelt zijdezacht op je huid. Eén keer dragen en je wilt niet meer terug.",
    highlight: { icon: "feather", text: "Zijdezacht: gladder dan katoen" },
    leadImage: "model",
  },
  cadeau: {
    key: "cadeau",
    kicker: "Cadeautip voor hem",
    headline: "Een cadeau dat hij écht elke dag draagt",
    sub: "Zijdezacht, fris en warm in de winter. Het witte shirt waar hij niet meer zonder wil.",
    highlight: { icon: "skin", text: "Een cadeau dat hij elke dag gebruikt" },
    leadImage: "packshot",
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
  },
  // For ads that sell the stack of shirts for every day, so the buy box opens
  // on the pack the ad named instead of the shop default.
  "4-pack": {
    key: "4-pack",
    kicker: "Eén keer goed kopen",
    headline: "Vier shirts. Klaar.",
    sub: "Elke ochtend hetzelfde shirt. Elke ochtend lekker.",
    highlight: { icon: "feather", text: "Zijdezacht: gladder dan katoen" },
    leadImage: "packshot",
    pack: "4-pack",
  },
  // For the ad that puts the V-neck next to the round neck. The angle stays on
  // when the visitor switches cut, so nothing here may say "this shirt" is a
  // V-neck: the text has to hold on the round neck page too.
  overhemd: {
    key: "overhemd",
    kicker: "Voor onder je overhemd",
    headline: "Je ondershirt hoort niemand te zien.",
    sub: "Een ronde hals piept bij een open boord vaak boven je overhemd uit. Een V-hals blijft uit beeld.",
    highlight: {
      icon: "feather",
      text: "Zacht op je huid, de hele dag onder je overhemd",
    },
    leadImage: "packshot",
    pack: "2-pack",
  },
  // For the partner who buys for him: not sure of his size, so the return
  // period comes up front.
  "voor-hem": {
    key: "voor-hem",
    kicker: "Voor hem",
    headline: "Nieuwe shirts koopt hij zelf toch niet.",
    sub: "Leg vier zachte witte bamboe shirts in zijn kast. Maat niet zeker? Kijk in een shirt dat hem goed past. Je hebt 14 dagen bedenktijd.",
    highlight: { icon: "feather", text: "Zachter en gladder dan katoen" },
    leadImage: "model",
    pack: "4-pack",
  },
}

export const isAdAngle = (value?: string | null): value is AdAngleKey =>
  !!value && (AD_ANGLES as readonly string[]).includes(value)

export const adAngle = (value?: string | null): AdAngle | undefined =>
  isAdAngle(value) ? ANGLES[value] : undefined

// Links from one cut of the shirt to another keep the angle, or the visitor
// loses the ad's headline and pack by switching neckline or fit.
export const productPath = (handle: string, angle?: AdAngle) =>
  `/products/${handle}${angle ? `?h=${angle.key}` : ""}`

export const activeDeadline = (angle?: AdAngle, now = new Date()) =>
  angle?.deadline && now < new Date(angle.deadline.until)
    ? angle.deadline.text
    : undefined
