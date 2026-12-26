import { STAINS_ARTICLE } from "@lib/util/articles"
import ArticleTemplate, { articleMetadata } from "@modules/articles/templates"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata = articleMetadata(STAINS_ARTICLE)

// Two Dutch consumer programmes that both cover this stain.
const KASSA =
  "https://www.bnnvara.nl/kassa/artikelen/zo-verwijder-en-voorkom-je-gele-zweetvlekken-in-witte-kleding"
const RADAR =
  "https://radar.avrotros.nl/artikel/zo-haal-je-gele-zweetvlekken-uit-je-witte-kleding-53117"

export default async function StainsArticle({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <ArticleTemplate
      article={STAINS_ARTICLE}
      countryCode={countryCode}
      answer="Gele okselvlekken ontstaan meestal door zweet en deodorant samen, vooral als er aluminium in de deodorant zit. Smeer de vlek in met groene zeep of een papje van zuiveringszout en water, laat dat een paar uur intrekken en was het shirt daarna. Droog het pas in de droger als de vlek weg is."
    >
      <h2>Waar komen de gele vlekken vandaan?</h2>
      <p>
        Zweet zelf is bijna kleurloos. Volgens{" "}
        <a href={KASSA} target="_blank" rel="noopener noreferrer">
          Kassa
        </a>{" "}
        ontstaan de gele vlekken als stoffen in deodorant, zoals aluminium,
        reageren met eiwitten in je zweet. Hoe langer de vlek blijft zitten, hoe
        lastiger je hem eruit krijgt.
      </p>

      <h2>Zo haal je de vlekken eruit</h2>
      <p>
        Deze twee middelen raden Kassa en{" "}
        <a href={RADAR} target="_blank" rel="noopener noreferrer">
          Radar
        </a>{" "}
        allebei aan:
      </p>
      <ul>
        <li>
          <strong>Groene zeep:</strong> wrijf de vlek in, laat het een paar uur
          intrekken, spoel uit en was het shirt.
        </li>
        <li>
          <strong>Zuiveringszout:</strong> maak een papje met water, smeer het
          op de vlek, laat het een paar uur zitten en was het shirt.
        </li>
      </ul>
      <p>
        Zie je na het wassen nog geel, herhaal het dan. Laat het shirt tot die
        tijd aan de lucht drogen. Door de warmte van een droger of strijkijzer
        zet de vlek zich juist vast.
      </p>

      <h2>Kun je een wit T-shirt bleken?</h2>
      <p>
        Kijk eerst op het waslabel. Staat er een driehoek met een kruis erdoor,
        dan mag je het shirt niet bleken. Dat geldt ook voor onze shirts. Meng
        bleekmiddel nooit met azijn: daarbij komt giftig chloorgas vrij.
      </p>

      <h2>Zo voorkom je gele vlekken</h2>
      <ul>
        <li>Laat je deodorant goed drogen voordat je je shirt aantrekt.</li>
        <li>Gebruik niet meer deodorant dan nodig.</li>
        <li>Probeer een deodorant zonder aluminium.</li>
        <li>Was een wit shirt zo snel mogelijk nadat je het hebt gedragen.</li>
      </ul>

      <h2>Krijgt een bamboe T-shirt ook gele vlekken?</h2>
      <p>
        Ja, dat kan bij elk wit shirt gebeuren, want de oorzaak zit in zweet en
        deodorant. Onze{" "}
        <LocalizedClientLink href="/store">bamboe T-shirts</LocalizedClientLink>{" "}
        was je op 40 °C en ze mogen op een lage stand in de droger, zodra de
        vlek weg is.
      </p>
    </ArticleTemplate>
  )
}
