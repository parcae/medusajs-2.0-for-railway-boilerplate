import { Icon, type IconName } from "@modules/home/components/why-bamboo/icons"
import { seasonalCopy } from "@lib/util/season"

// The four reasons to buy, readable in two seconds right under the hero.
// The temperature benefit follows the season (lib/util/season.ts).
export default function UspBar() {
  const season = seasonalCopy()
  const USPS: { icon: IconName; title: string; text: string }[] = [
    { icon: "feather", title: "Ultiem zacht", text: "Gladder dan katoen" },
    { icon: "thermo", title: season.benefitTitle, text: season.benefitText },
    { icon: "fresh", title: "OEKO-TEX® getest", text: "Klasse I, de strengste" },
    { icon: "pin", title: "Transparante herkomst", text: "Van bamboe tot shirt" },
  ]

  return (
    <section aria-label="Voordelen" className="bg-white border-y border-brand-100">
      <ul className="content-container grid grid-cols-2 small:grid-cols-4 gap-6 py-6">
        {USPS.map((usp) => (
          <li key={usp.title} className="flex items-center gap-x-3">
            <span className="flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-brand-50 text-brand-600">
              <Icon name={usp.icon} />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-semibold">{usp.title}</span>
              <span className="text-xs text-brand-800/70">{usp.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
