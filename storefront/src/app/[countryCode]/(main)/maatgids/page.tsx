import { Metadata } from "next"

import { getStoreName } from "@lib/util/env"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SizeTable from "@modules/products/components/size-table"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Maatgids: welke maat bamboe T-shirt? | ${getStoreName()}`,
  description:
    "Alle maten van onze bamboe T-shirts in centimeters, van S tot XXL, voor slim fit en regular fit. Zo meet je welke maat jou past.",
}

const HOW_TO_MEASURE = [
  {
    title: "Borstbreedte",
    text: "Van oksel tot oksel, recht over de voorkant.",
  },
  {
    title: "Lengte",
    text: "Over de rug, van de hals tot de onderkant van het shirt.",
  },
  {
    title: "Schouderbreedte",
    text: "Over de rug, van schoudernaad tot schoudernaad.",
  },
  {
    title: "Mouwlengte",
    text: "Van de schoudernaad tot het einde van de mouw.",
  },
]

export default function SizeGuidePage() {
  return (
    <>
      <section className="bg-cream">
        <div className="content-container py-12 small:py-16">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
              Maatgids
            </p>
            <h1 className="text-4xl small:text-5xl font-bold leading-[1.1] mb-6">
              Welke maat bamboe T-shirt heb je nodig?
            </h1>
            <p className="text-lg leading-relaxed">
              Onze shirts vallen normaal, dus kies je gebruikelijke maat. Wil je
              het zeker weten, leg dan een T-shirt dat je goed past plat neer.
              Meet de borstbreedte en kies hieronder de maat die daar het
              dichtst bij zit.
            </p>
          </div>
        </div>
      </section>

      <section className="content-container py-12 small:py-16">
        <p className="mb-8 max-w-2xl text-brand-800/80">
          Alle maten zijn in centimeters en gemeten aan het shirt zelf, plat
          neergelegd. Ze gelden voor de ronde hals en de V-hals. Een klein
          verschil per shirt is mogelijk.
        </p>
        <div className="grid grid-cols-1 small:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold mb-3">Slim fit</h2>
            <SizeTable fit="slim" />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-3">Regular fit</h2>
            <SizeTable fit="regular" />
          </div>
        </div>
      </section>

      <section className="bg-brand-50 py-12 small:py-16">
        <div className="content-container">
          <h2 className="text-3xl font-bold mb-8">Zo meet je een T-shirt</h2>
          <ul className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-4 gap-6">
            {HOW_TO_MEASURE.map((step) => (
              <li
                key={step.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm leading-relaxed text-brand-800/80">
                  {step.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="content-container py-12 small:py-16">
        <div className="max-w-2xl leading-relaxed text-brand-800 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-brand-900 [&_h2]:mt-10 [&_h2]:mb-3 [&>h2:first-child]:mt-0 [&_a]:underline [&_a]:text-brand-700">
          <h2>Wat is het verschil tussen slim fit en regular fit?</h2>
          <p>
            Regular fit is ruimer. In maat M is het shirt bij de borst 2 cm
            breder dan slim fit, in XL en XXL 4 cm. De schouders zijn in elke
            maat 4 cm breder en de mouwen 2 cm langer. De lengte van het shirt
            is gelijk.
          </p>

          <h2>Twijfel je tussen twee maten?</h2>
          <p>
            Kies de kleinste als je het shirt onder een overhemd of trui draagt,
            zodat het minder plooit. Kies de grootste als je het los draagt en
            van wat meer ruimte houdt. Per maat scheelt de lengte 2 tot 3 cm.
          </p>

          <h2>Past het toch niet?</h2>
          <p>
            Je hebt 14 dagen bedenktijd nadat je je bestelling hebt ontvangen.
            Hoe het werkt, lees je bij{" "}
            <LocalizedClientLink href="/returns">
              retourneren
            </LocalizedClientLink>
            .
          </p>
        </div>
      </section>

      <section className="bg-brand-900 text-white">
        <div className="content-container py-12 flex flex-col small:flex-row gap-6 items-start small:items-center justify-between">
          <p className="text-xl font-semibold">Weet je je maat?</p>
          <LocalizedClientLink
            href="/store"
            className="rounded-full bg-brand-400 px-6 py-3 font-semibold text-brand-900 hover:bg-brand-300"
          >
            Shop de T-shirts
          </LocalizedClientLink>
        </div>
      </section>
    </>
  )
}
