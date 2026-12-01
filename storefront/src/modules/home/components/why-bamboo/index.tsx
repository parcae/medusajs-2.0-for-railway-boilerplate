import { Icon, type IconName } from "./icons"
import { seasonalCopy } from "@lib/util/season"

// Mirrors the bamboo benefits in the product descriptions, so the homepage,
// the product pages and what AI assistants read about the store all say the
// same thing.
const BENEFITS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "feather",
    title: "Ultiem zacht",
    text: "Bamboevezel heeft een gladde, ronde structuur zonder scherpe randjes. Het voelt direct comfortabel op de huid en valt soepel.",
  },
  {
    icon: "thermo",
    title: "SEASON",
    text: "De poreuze vezel voert warmte en vocht sneller af dan katoen, en houdt in de winter juist een isolerende luchtlaag vast.",
  },
  {
    icon: "drop",
    title: "Vochtregulerend",
    text: "Bamboe neemt tot drie keer zijn eigen gewicht aan vocht op en laat het snel verdampen. Minder klam, minder zweetplekken.",
  },
  {
    icon: "fresh",
    title: "Van nature fris",
    text: "Bamboevezel bevat van nature bamboo-kun, dat geurvormende bacteriën remt. Je shirt blijft langer fris.",
  },
  {
    icon: "skin",
    title: "Huidvriendelijk",
    text: "Hypoallergeen en geschikt voor de gevoelige huid. Bovendien UV-werend.",
  },
  {
    icon: "leaf",
    title: "Duurzamer geteeld",
    text: "Bamboe groeit snel, vraagt weinig water en wordt doorgaans zonder pesticiden verbouwd. Het shirt behoudt goed zijn vorm en kleur.",
  },
]

export default function WhyBamboo() {
  return (
    <section
      id="waarom-bamboe"
      className="scroll-mt-32 bg-brand-50 py-16 small:py-24"
    >
      <div className="content-container">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
            Waarom bamboe
          </p>
          <h2 className="text-3xl small:text-4xl font-bold leading-tight">
            Een basic shirt, maar dan met stof die echt iets doet
          </h2>
        </div>
        <ul className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-3 gap-6">
          {BENEFITS.map((b) => (
            <li key={b.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <span className="flex items-center justify-center w-11 h-11 rounded-full bg-brand-400 text-brand-900 mb-4">
                <Icon name={b.icon} />
              </span>
              <h3 className="text-lg font-semibold mb-2">
                {b.title === "SEASON" ? seasonalCopy().whyTitle : b.title}
              </h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                {b.text}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-brand-800/80">
          Samenstelling: 67% bamboevezel, 28% biologisch katoen, 5% elastaan.
        </p>
      </div>
    </section>
  )
}
