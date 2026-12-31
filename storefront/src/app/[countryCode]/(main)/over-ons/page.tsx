import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { COMPANY, CompanyDetails } from "@modules/policies/templates"
import { getStoreName } from "@lib/util/env"
import { COMPOSITION } from "@lib/util/origin"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Over ons | ${getStoreName()}`,
  description:
    "Bamboo First maakt witte bamboe T-shirts voor heren, uit eigen zoektocht naar een shirt dat in zomer en winter prettig draagt. Lees het verhaal.",
}

// What the shirt does is stated here the way the rest of the shop states it
// (see lib/util/origin.ts): the fibre is "viscose (uit bamboe)", never
// "bamboevezel", and nothing is claimed that a certificate or the
// manufacturer's written answers do not support. The story in the first
// section is the owner's own, so it is written as his experience and makes no
// promise about stains or colour.
const QUESTIONS = [
  {
    q: "Is een bamboe T-shirt beter dan katoen?",
    a: "Dat hangt af van wat je belangrijk vindt. De viscose uit bamboe maakt ons shirt zacht en soepel en voert vocht goed af. Het biologisch katoen geeft stevigheid. Voor ons was dat de combinatie die het prettigst draagt, in de zomer en in de winter.",
  },
  {
    q: "Waar is het shirt van gemaakt?",
    a: `${COMPOSITION}. Op het etiket heet bamboevezel volgens de Europese textielregels viscose. Waar de stof en het shirt precies vandaan komen, lees je op de pagina Herkomst & materiaal.`,
  },
  {
    q: "Welke pasvorm en hals zijn er?",
    a: "Je kiest uit vier witte shirts: slim fit of regular fit, elk met ronde hals of V-hals. Slim fit sluit aan op het lichaam, regular fit zit wat ruimer.",
  },
  {
    q: "Hoe was ik een bamboe T-shirt?",
    a: "Wassen kan op 40 °C en het shirt mag op een lage stand in de droger.",
  },
]

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QUESTIONS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }

  return (
    <>
      <section className="bg-cream">
        <div className="content-container py-12 small:py-20 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
            Over ons
          </p>
          <h1 className="text-4xl small:text-5xl font-bold leading-[1.1] mb-6">
            Een wit shirt dat het hele jaar prettig blijft
          </h1>
          <p className="text-lg text-brand-800/80">
            {getStoreName()} maakt witte T-shirts voor heren van bamboe. We
            maken één ding en proberen dat zo goed mogelijk te doen: een
            basisshirt dat zacht aanvoelt en comfortabel draagt, in de zomer én
            in de winter.
          </p>
        </div>
      </section>

      <section className="content-container py-16 small:py-20 grid grid-cols-1 small:grid-cols-[1fr_2fr] gap-10">
        <h2 className="text-3xl font-bold leading-tight">
          Het verhaal achter Bamboo First
        </h2>
        <div className="flex flex-col gap-y-4 text-lg leading-relaxed text-brand-800/80">
          <p>
            Ik droeg altijd katoenen shirts, maar echt lekker zaten ze nooit. In
            de zomer werd het vaak te warm, in de winter voelde katoen juist
            koud aan.
          </p>
          <p>
            Witte shirts waren het lastigst. Zweet en deodorant lieten vlekken
            achter die er moeilijk uit gingen, en na een paar wasbeurten
            verkleurde het wit en bleef een shirt niet lang mooi wit.
          </p>
          <p>
            Dat moet toch anders kunnen, dacht ik. Dus ging ik op zoek naar een
            beter alternatief. Na een aantal experimenten vond ik de bamboe
            combinatie die voor mij het comfortabelst draagt. Daar worden de
            shirts van {getStoreName()} nu van gemaakt.
          </p>
          <p className="text-base font-semibold text-brand-900">
            Martijn, oprichter van {getStoreName()}
          </p>
        </div>
      </section>

      <section className="bg-brand-50 py-16 small:py-20">
        <div className="content-container">
          <h2 className="text-3xl font-bold mb-10">
            Waarom een bamboe mix
          </h2>
          <ul className="grid grid-cols-1 small:grid-cols-3 gap-6">
            <li className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-2">Zacht en soepel</h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                De viscose uit bamboe maakt het shirt zacht en soepel.
              </p>
            </li>
            <li className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-2">
                Fijn in elk seizoen
              </h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                Koel in de zomer en warm in de winter: precies wat ik miste in
                een gewoon katoenen shirt.
              </p>
            </li>
            <li className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-2">
                Ademt en voert vocht af
              </h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                In de zomer kan zweet makkelijk verdampen, in de winter kan
                vocht ook onder je trui weg. Zo blijft het shirt prettig zitten.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="content-container py-16 small:py-20 grid grid-cols-1 small:grid-cols-2 gap-10">
        <div>
          <h2 className="text-3xl font-bold mb-4">Wat zit er in het shirt?</h2>
          <p className="text-lg font-semibold mb-4">{COMPOSITION}</p>
          <p className="text-sm leading-relaxed text-brand-800/80 mb-4">
            Zo weet je precies wat je draagt. De stof is gecertificeerd volgens
            OEKO-TEX® STANDARD 100. Waar het bamboe groeit, waar de stof wordt
            gebreid en waar het shirt wordt genaaid, vertellen we op de pagina
            over herkomst.
          </p>
          <LocalizedClientLink
            href="/herkomst"
            className="text-sm font-semibold underline text-brand-700 hover:text-brand-800"
          >
            Lees meer over herkomst & materiaal
          </LocalizedClientLink>
        </div>

        <div>
          <h2 className="text-3xl font-bold mb-4">Zo werken we</h2>
          <ul className="flex flex-col gap-y-3 text-sm leading-relaxed text-brand-800/80 list-disc pl-5">
            <li>
              Vier witte basisshirts: slim fit of regular fit, met ronde hals of
              V-hals.
            </li>
            <li>
              We verzenden naar Nederland en België. De verzendkosten zie
              je vooraf in de winkelmand.
            </li>
            <li>
              14 dagen bedenktijd. Lees{" "}
              <LocalizedClientLink
                href="/returns"
                className="underline text-brand-700 hover:text-brand-800"
              >
                hoe retourneren werkt
              </LocalizedClientLink>
              .
            </li>
            <li>
              Zonder plastic verpakking: je shirt komt in papier, in een
              kartonnen doos met papieren tape.
            </li>
            <li>
              Vragen? Mail ons op{" "}
              <a
                href={`mailto:${COMPANY.email}`}
                className="underline text-brand-700 hover:text-brand-800"
              >
                {COMPANY.email}
              </a>
              . Er zit een mens achter die antwoord geeft.
            </li>
          </ul>
        </div>
      </section>

      <section className="bg-brand-50 py-16 small:py-20">
        <div className="content-container grid grid-cols-1 small:grid-cols-[1fr_2fr] gap-10">
          <h2 className="text-3xl font-bold leading-tight">
            Veelgestelde vragen
          </h2>
          <div className="divide-y divide-brand-200 border-y border-brand-200">
            {QUESTIONS.map((item) => (
              <div key={item.q} className="py-4">
                <h3 className="font-semibold">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-800/80">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-container py-12">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-3">
          Bedrijfsgegevens
        </h2>
        <div className="text-sm leading-relaxed text-brand-800/80 [&_a]:underline">
          <CompanyDetails />
        </div>
      </section>

      <section className="bg-brand-900 text-white">
        <div className="content-container py-12 flex flex-col small:flex-row gap-6 items-start small:items-center justify-between">
          <p className="text-xl font-semibold">Benieuwd hoe het draagt?</p>
          <LocalizedClientLink
            href="/store"
            className="rounded-full bg-brand-400 px-6 py-3 font-semibold text-brand-900 hover:bg-brand-300"
          >
            Shop de T-shirts
          </LocalizedClientLink>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  )
}
