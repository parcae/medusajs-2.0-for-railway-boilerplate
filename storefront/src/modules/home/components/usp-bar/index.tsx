import { Icon, type IconName } from "@modules/home/components/why-bamboo/icons"

// The four reasons to buy, readable in two seconds right under the hero.
const USPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "feather", title: "Ultiem zacht", text: "Gladder dan katoen" },
  { icon: "thermo", title: "Verkoelend", text: "Voert warmte en vocht af" },
  { icon: "fresh", title: "Van nature fris", text: "Remt geurtjes" },
  { icon: "leaf", title: "Duurzamer", text: "Snelgroeiend bamboe" },
]

export default function UspBar() {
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
