import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Icon } from "@modules/home/components/why-bamboo/icons"
import { getStoreName } from "@lib/util/env"
import { COMPOSITION, JOURNEY, OEKO_TEX } from "@lib/util/origin"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Herkomst & materiaal | ${getStoreName()}`,
  description:
    "Waar en hoe het bamboe T-shirt van Bamboo First wordt gemaakt: bamboe uit Yibin, stof uit Foshan, genaaid in Chengdu. Stof gecertificeerd volgens OEKO-TEX® STANDARD 100.",
}

// Plain questions with plain answers, also given to search engines and AI
// assistants as FAQPage data. Only what the certificates and the
// manufacturer's written answers support.
const QUESTIONS = [
  {
    q: "Wat is bamboe-viscose?",
    a: "Bamboe-viscose is een vezel die wordt gemaakt van de cellulose (pulp) uit bamboe. De pulp wordt opgelost en tot nieuwe vezels geperst. Op het etiket heet dat volgens de Europese textielregels viscose. Daarom staat er bij ons: viscose (uit bamboe).",
  },
  {
    q: "Waar wordt het shirt gemaakt?",
    a: "In China. De bamboe groeit in Yibin (Sichuan), de stof wordt gebreid door Foshan Zhuyuan Textile in Foshan (Guangdong) en het shirt wordt genaaid in Chengdu (Sichuan).",
  },
  {
    q: "Wat betekent OEKO-TEX® STANDARD 100?",
    a: `Dat de stof door een onafhankelijk instituut is getest op schadelijke stoffen, zoals bepaalde kleurstoffen, formaldehyde en zware metalen. Onze stof valt in productklasse ${OEKO_TEX.productClass}: de strengste klasse, die ook geldt voor babytextiel. Je kunt het certificaat ${OEKO_TEX.number} zelf controleren op oeko-tex.com.`,
  },
]

export default function OriginPage() {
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
            Herkomst & materiaal
          </p>
          <h1 className="text-4xl small:text-5xl font-bold leading-[1.1] mb-6">
            Van bamboe tot T-shirt
          </h1>
          <p className="text-lg text-brand-800/80">
            We vertellen je graag precies waar je shirt van gemaakt is en waar
            het vandaan komt. Met plaatsnamen, een certificaat dat je zelf kunt
            controleren, en zonder vage beloftes.
          </p>
        </div>
      </section>

      <section className="content-container py-16 small:py-20">
        <h2 className="text-3xl font-bold mb-10">De reis van je shirt</h2>
        <ol className="grid grid-cols-1 small:grid-cols-4 gap-6">
          {JOURNEY.map((stage, i) => (
            <li key={stage.step} className="rounded-2xl bg-brand-50 p-6">
              <span className="flex items-center justify-center w-9 h-9 rounded-full bg-brand-400 text-brand-900 font-bold mb-4">
                {i + 1}
              </span>
              <h3 className="text-lg font-semibold">{stage.step}</h3>
              <p className="text-sm font-semibold text-brand-600 mb-2">
                {stage.place}
              </p>
              <p className="text-sm leading-relaxed text-brand-800/80">
                {stage.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-brand-50 py-16 small:py-20">
        <div className="content-container grid grid-cols-1 small:grid-cols-2 gap-10">
          <div>
            <h2 className="text-3xl font-bold mb-4">Samenstelling</h2>
            <p className="text-lg font-semibold mb-4">{COMPOSITION}</p>
            <p className="text-sm leading-relaxed text-brand-800/80">
              De viscose uit bamboe maakt het shirt zacht en soepel en neemt
              goed vocht op. Het katoen geeft stevigheid en het elastaan zorgt
              dat het shirt licht meerekt en zijn vorm houdt. Wassen kan op
              40 °C en het shirt mag op een lage stand in de droger.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <span className="flex items-center justify-center w-11 h-11 rounded-full bg-brand-400 text-brand-900 mb-4">
              <Icon name="fresh" />
            </span>
            <h2 className="text-2xl font-bold mb-3">
              Getest op schadelijke stoffen
            </h2>
            <p className="text-sm leading-relaxed text-brand-800/80 mb-4">
              De stof van ons shirt is gecertificeerd volgens OEKO-TEX®
              STANDARD 100, in productklasse {OEKO_TEX.productClass}: de
              strengste klasse, die ook geldt voor babytextiel.
            </p>
            <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 mb-4">
              <dt className="font-semibold">Certificaat</dt>
              <dd>{OEKO_TEX.number}</dd>
              <dt className="font-semibold">Houder</dt>
              <dd>{OEKO_TEX.holder}</dd>
            </dl>
            <a
              href={OEKO_TEX.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold underline text-brand-700 hover:text-brand-800"
            >
              Controleer het certificaat op oeko-tex.com
            </a>
          </div>
        </div>
      </section>

      <section className="content-container py-16 small:py-20 grid grid-cols-1 small:grid-cols-[1fr_2fr] gap-10">
        <div>
          <h2 className="text-3xl font-bold leading-tight mb-4">
            Vragen over materiaal en herkomst
          </h2>
          <p className="text-sm text-brand-800/80">
            Wil je meer weten? Mail ons op{" "}
            <a
              href="mailto:hallo@bamboofirst.com"
              className="underline text-brand-700 hover:text-brand-800"
            >
              hallo@bamboofirst.com
            </a>
            .
          </p>
        </div>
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
      </section>

      <section className="bg-brand-900 text-white">
        <div className="content-container py-12 flex flex-col small:flex-row gap-6 items-start small:items-center justify-between">
          <p className="text-xl font-semibold">
            Benieuwd hoe het draagt?
          </p>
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
