import { COMPOSITION, OEKO_TEX } from "@lib/util/origin"
import { paymentMethodsText } from "@lib/util/payment-methods"

// Questions shoppers (and AI assistants answering for them) ask before buying.
// Every answer here is a fact the store stands behind; keep it that way, and
// keep the JSON-LD below in sync, since it is built from the same list.
const faqFor = (countryCode?: string) => [
  {
    q: "Wat is het verschil tussen slim fit en regular fit?",
    a: "Slim fit is getailleerd en valt dicht bij het lichaam. Regular fit valt losser, met meer ruimte in de schouders en romp. Beide shirts vallen normaal: kies je gebruikelijke maat.",
  },
  {
    q: "Welke maten zijn er?",
    a: "Alle modellen zijn verkrijgbaar in S, M, L, XL en XXL. In de maatgids staan alle maten in centimeters.",
  },
  {
    q: "Waar is het shirt van gemaakt?",
    a: `${COMPOSITION}. Daardoor is het zacht, ademend en rekt het licht mee. Bamboe-viscose is een vezel die wordt gemaakt van de cellulose uit bamboe; volgens de Europese textielregels heet die op het etiket viscose.`,
  },
  {
    q: "Waar wordt het shirt gemaakt?",
    a: "In China. De bamboe groeit in Yibin (Sichuan), de stof wordt gebreid in Foshan (Guangdong) en het shirt wordt genaaid in Chengdu (Sichuan). Op de pagina Herkomst & materiaal lees je er meer over.",
  },
  {
    q: "Is het shirt getest op schadelijke stoffen?",
    a: `Ja. De stof is gecertificeerd volgens OEKO-TEX® STANDARD 100 in productklasse ${OEKO_TEX.productClass}, de strengste klasse, die ook voor babytextiel geldt. Het certificaatnummer is ${OEKO_TEX.number}; je kunt het controleren op oeko-tex.com.`,
  },
  {
    q: "Hoe was ik een bamboe T-shirt?",
    a: "In de wasmachine op 40 °C. Het shirt mag op een lage stand in de droger.",
  },
  {
    q: "Is een bamboe shirt beter dan katoen?",
    a: "Bamboe-viscose voelt zachter en soepeler aan dan katoen, ademt goed, helpt je temperatuur te regelen (warmte en vocht afvoeren in de zomer, een isolerende luchtlaag vasthouden in de winter) en remt van nature geurvormende bacteriën. Daardoor draagt het shirt het hele jaar prettiger en blijft het langer fris dan een vergelijkbaar katoenen shirt.",
  },
  {
    q: "Wat kost de verzending?",
    a: "Verzending naar Nederland kost € 4,95 en naar België € 6,95. Vanaf € 50 verzenden we gratis, dus een 4-pack wordt altijd gratis verzonden.",
  },
  {
    q: "Kan ik voordeliger meerdere shirts kopen?",
    a: "Ja. Elk model is er als los shirt (€ 28,95), als 2-pack (€ 39,95, € 19,98 per shirt) en als 4-pack (€ 77,95, € 19,49 per shirt), in één maat. Een pack kies je op de productpagina.",
  },
  {
    q: "Hoe kan ik betalen?",
    a: `Je betaalt veilig via Mollie, onder andere met ${paymentMethodsText(
      countryCode
    )}.`,
  },
  {
    q: "Kan ik mijn bestelling retourneren?",
    a: "Ja. Je hebt 14 dagen bedenktijd na ontvangst. Op de pagina Retourneren lees je hoe het werkt.",
  },
]

// The payment answer names the methods for the country of the page.
export default function Faq({ countryCode }: { countryCode?: string }) {
  const FAQ = faqFor(countryCode)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }

  return (
    <section
      id="veelgestelde-vragen"
      className="scroll-mt-32 py-16 small:py-24 bg-cream"
    >
      <div className="content-container grid grid-cols-1 small:grid-cols-[1fr_2fr] gap-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
            Veelgestelde vragen
          </p>
          <h2 className="text-3xl font-bold leading-tight mb-4">
            Alles wat je wilt weten
          </h2>
          <p className="text-sm text-brand-800/80">
            Staat je vraag er niet tussen? Mail ons op{" "}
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
          {FAQ.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-x-4 font-semibold">
                {item.q}
                <span
                  className="text-brand-600 transition-transform group-open:rotate-45 text-xl leading-none"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-brand-800/80">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  )
}
