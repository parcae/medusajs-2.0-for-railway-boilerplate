import { REAL_BAMBOO_ARTICLE } from "@lib/util/articles"
import { COMPOSITION, OEKO_TEX } from "@lib/util/origin"
import ArticleTemplate, { articleMetadata } from "@modules/articles/templates"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata = articleMetadata(REAL_BAMBOO_ARTICLE)

// EU regulation 1007/2011. Annex I holds the list of fibre names.
const TEXTILE_REGULATION = "https://eur-lex.europa.eu/eli/reg/2011/1007/oj"

export default async function RealBambooArticle({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <ArticleTemplate
      article={REAL_BAMBOO_ARTICLE}
      countryCode={countryCode}
      answer="De grondstof is bamboe, maar de vezel in je shirt is viscose. Bamboe wordt eerst pulp, en die pulp wordt in een chemisch proces een zachte vezel. Daarom hoort er op het etiket viscose te staan. Vaak zit er ook katoen en elastaan in het shirt."
    >
      <h2>Hoe wordt bamboe een T-shirt?</h2>
      <p>
        Van de bamboe wordt eerst pulp gemaakt. Die bestaat vooral uit
        cellulose, de bouwstof van planten. De pulp wordt met chemicaliën
        opgelost en door kleine gaatjes geperst, waarna er nieuwe vezels
        ontstaan. Van die vezels wordt garen gesponnen en van het garen wordt
        stof gebreid.
      </p>

      <h2>Waarom heet het dan viscose?</h2>
      <p>
        Omdat de naam van een vezel vertelt hoe hij is gemaakt. De{" "}
        <a href={TEXTILE_REGULATION} target="_blank" rel="noopener noreferrer">
          Europese textielverordening
        </a>{" "}
        heeft een vaste lijst met vezelnamen. Viscose staat daarop, bamboe niet.
        Viscose kan ook van hout worden gemaakt, dus als een merk de grondstof
        erbij zet, weet je meer: viscose (uit bamboe).
      </p>
      <p>
        Bamboe kan ook zonder dit proces tot vezel worden verwerkt. Dat geeft
        een andere stof dan de gladde, soepele jersey van een bamboe T-shirt.
      </p>

      <h2>Is een shirt met “bamboe” in de naam dan misleidend?</h2>
      <p>
        Niet als de winkel erbij vertelt wat het is. Wij noemen onze shirts ook
        bamboe T-shirts, omdat bijna iedereen ze zo noemt en zoekt. In de
        samenstelling staat daarom altijd precies wat erin zit.
      </p>

      <h2>Waar let je op als je een bamboe shirt koopt?</h2>
      <ul>
        <li>
          <strong>De samenstelling:</strong> staan er percentages bij, en wordt
          viscose genoemd?
        </li>
        <li>
          <strong>De herkomst:</strong> vertelt het merk waar de stof en het
          shirt worden gemaakt?
        </li>
        <li>
          <strong>Een certificaat:</strong> staat er een nummer bij dat je zelf
          kunt controleren?
        </li>
      </ul>

      <h2>Wat zit er in ons shirt?</h2>
      <p>
        Ons shirt bestaat uit {COMPOSITION}. De bamboe groeit in Yibin, de stof
        wordt gebreid in Foshan en het shirt wordt genaaid in Chengdu, alle drie
        in China. De stof is gecertificeerd volgens OEKO-TEX® STANDARD 100, dus
        getest op schadelijke stoffen. Je kunt{" "}
        <a href={OEKO_TEX.url} target="_blank" rel="noopener noreferrer">
          certificaat {OEKO_TEX.number}
        </a>{" "}
        zelf opzoeken. Meer lees je bij{" "}
        <LocalizedClientLink href="/herkomst">
          herkomst en materiaal
        </LocalizedClientLink>
        .
      </p>
    </ArticleTemplate>
  )
}
