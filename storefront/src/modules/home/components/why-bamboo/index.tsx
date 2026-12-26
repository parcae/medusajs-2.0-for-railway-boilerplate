import Image from "next/image"

import { Icon, type IconName } from "./icons"
import { seasonalCopy } from "@lib/util/season"
import { COTTON_ARTICLE, articlePath } from "@lib/util/articles"
import { COMPOSITION } from "@lib/util/origin"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Mirrors the bamboo benefits in the product descriptions, so the homepage,
// the product pages and what AI assistants read about the store all say the
// same thing. The antibacterial, UV and hypoallergenic claims are kept at the
// owner's decision; there is no test report on our fabric for them yet, so
// add the norm and result here once Ecogarments delivers one. "Duurzamer"
// went: since 27 September 2026 a generic green claim needs proof, so the
// cards state facts instead (see lib/util/origin.ts).
// Close-up of the jersey, so the "zacht" and "soepel" claims have something to
// look at. Cloudinary, folder bamboofirst/site.
const FABRIC_IMAGE =
  "https://res.cloudinary.com/u9t3eaxv/image/upload/c_fill,ar_4:3,w_1200/f_auto/q_auto/v1796637447/bamboofirst/site/stof-close-up.jpg"

type Benefit = { icon: IconName; title: string; text: string }

// Built per render, not once at module load, so the season can turn over
// while the server keeps running.
const benefits = (season = seasonalCopy()): Benefit[] => [
  {
    icon: "feather",
    title: "Ultiem zacht",
    text: "Bamboevezel heeft een gladde, ronde structuur zonder scherpe randjes. Het voelt direct comfortabel op de huid en valt soepel.",
  },
  {
    icon: "thermo",
    title: season.whyTitle,
    text: season.whyText,
  },
  {
    icon: "drop",
    title: "Ademt en voert vocht af",
    text: season.breatheText,
  },
  {
    icon: "fresh",
    title: "Van nature fris",
    text: "Bamboevezel bevat van nature bamboo-kun, dat geurvormende bacteriën remt. Je shirt blijft langer fris.",
  },
  {
    icon: "skin",
    title: "Huidvriendelijk",
    text: "Hypoallergeen, geschikt voor de gevoelige huid en UV-werend. De stof is gecertificeerd volgens OEKO-TEX® STANDARD 100, in productklasse I: de strengste klasse.",
  },
  {
    icon: "pin",
    title: "Herkomst die je kunt nagaan",
    text: "Bamboe uit Yibin, stof uit Foshan, genaaid in Chengdu. Op onze herkomstpagina lees je hoe je shirt wordt gemaakt.",
  },
]

export default function WhyBamboo() {
  return (
    <section
      id="waarom-bamboe"
      className="scroll-mt-32 bg-brand-50 py-16 small:py-24"
    >
      <div className="content-container">
        <div className="grid grid-cols-1 small:grid-cols-2 items-center gap-8 small:gap-12 mb-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
              Waarom bamboe
            </p>
            <h2 className="text-3xl small:text-4xl font-bold leading-tight">
              Een basic shirt, maar dan met stof die echt iets doet
            </h2>
            <p className="mt-4 text-brand-800/80 max-w-lg">
              Zacht, soepel vallend jersey van bamboevezel met biologisch
              katoen. Je voelt het verschil met katoen zodra je het aantrekt.
            </p>
          </div>
          <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-white shadow-sm">
            <Image
              src={FABRIC_IMAGE}
              alt="Close-up van de zachte witte bamboe-jersey stof van een Bamboo First T-shirt"
              fill
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
        <ul className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-3 gap-6">
          {benefits().map((b) => (
            <li key={b.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <span className="flex items-center justify-center w-11 h-11 rounded-full bg-brand-400 text-brand-900 mb-4">
                <Icon name={b.icon} />
              </span>
              <h3 className="text-lg font-semibold mb-2">{b.title}</h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                {b.text}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-brand-800/80">
          Samenstelling: {COMPOSITION}.{" "}
          <LocalizedClientLink
            href="/herkomst"
            className="underline text-brand-700 hover:text-brand-800"
          >
            Lees meer over herkomst en materiaal
          </LocalizedClientLink>{" "}
          of{" "}
          <LocalizedClientLink
            href={articlePath(COTTON_ARTICLE)}
            className="underline text-brand-700 hover:text-brand-800"
          >
            vergelijk bamboe met katoen
          </LocalizedClientLink>
        </p>
      </div>
    </section>
  )
}
