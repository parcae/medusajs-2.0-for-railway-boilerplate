import { COTTON_ARTICLE } from "@lib/util/articles"
import { COMPOSITION } from "@lib/util/origin"
import ArticleTemplate, { articleMetadata } from "@modules/articles/templates"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata = articleMetadata(COTTON_ARTICLE)

const COMPARISON = [
  ["Gevoel", "Glad en soepel", "Steviger en droger"],
  [
    "Vocht",
    "Neemt meer op en laat damp makkelijker door",
    "Neemt goed op, voelt sneller klam",
  ],
  ["Val", "Valt soepel langs het lichaam", "Houdt meer zijn eigen vorm"],
  [
    "Productie",
    "Pulp wordt in een chemisch proces vezel",
    "Plantaardige vezel, direct gesponnen",
  ],
  ["Prijs", "Meestal hoger", "Vaak lager"],
]

// The studies behind the comfort claims. The first measured knitted fabrics
// (cotton, bamboo and a 50/50 blend); the second found no comfort advantage,
// and is named so the article does not promise more than is known.
const FABRIC_STUDY = "https://link.springer.com/doi/10.1007/s10765-012-1386-7"
const COMFORT_STUDY = "https://ajol.info/index.php/jfecs/article/view/61642"

export default async function CottonArticle({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <ArticleTemplate
      article={COTTON_ARTICLE}
      countryCode={countryCode}
      answer="Kies bamboe als je een zacht, soepel shirt wilt dat goed ademt als het warm is. Kies katoen als je een steviger shirt wilt of zo min mogelijk wilt uitgeven. Een mix geeft je de zachtheid van bamboe met de stevigheid van katoen."
    >
      <h2>Bamboe en katoen naast elkaar</h2>
      <div className="overflow-x-auto mb-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-brand-300">
              <th scope="col" className="py-3 pr-4">
                <span className="sr-only">Eigenschap</span>
              </th>
              <th scope="col" className="py-3 pr-4">
                Viscose uit bamboe
              </th>
              <th scope="col" className="py-3">
                Katoen
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([label, bamboo, cotton]) => (
              <tr key={label} className="border-b border-brand-200 align-top">
                <th scope="row" className="py-3 pr-4 font-semibold">
                  {label}
                </th>
                <td className="py-3 pr-4">{bamboo}</td>
                <td className="py-3">{cotton}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Is een bamboe shirt echt van bamboe?</h2>
      <p>
        De grondstof wel, de vezel is viscose. Bamboepulp wordt opgelost en tot
        nieuwe vezels geperst. Daarom staat er op het etiket viscose, en niet
        bamboe. Op onze pagina over{" "}
        <LocalizedClientLink href="/herkomst">
          herkomst en materiaal
        </LocalizedClientLink>{" "}
        lees je waar dat bij ons gebeurt.
      </p>

      <h2>Is bamboe koeler in de zomer?</h2>
      <p>
        Vaak wel. In een{" "}
        <a href={FABRIC_STUDY} target="_blank" rel="noopener noreferrer">
          vergelijking van gebreide stoffen
        </a>{" "}
        lieten stoffen met meer bamboe meer lucht en waterdamp door dan katoen.
        Zo kan zweet makkelijker verdampen, en dat koelt je huid. De stoffen met
        meer bamboe waren ook dunner en lichter, en dat telt mee.
      </p>

      <h2>En in de winter?</h2>
      <p>
        In dezelfde vergelijking geleidden stoffen met meer bamboe minder
        warmte. Dat is prettig als laag onder een trui: je warmte blijft beter
        bij je, terwijl vocht weg kan. Een T-shirt blijft wel een dunne laag, dus
        de meeste warmte komt van wat je eroverheen draagt.
      </p>

      <h2>Wat is beter als je snel zweet?</h2>
      <p>
        Viscose uit bamboe neemt meer vocht op dan katoen en laat damp
        makkelijker door. Daardoor voelt het shirt minder snel klam. Het houdt
        zweten niet tegen.
      </p>

      <h2>Voelt bamboe voor iedereen beter?</h2>
      <p>
        Nee. Er is ook{" "}
        <a href={COMFORT_STUDY} target="_blank" rel="noopener noreferrer">
          onderzoek
        </a>{" "}
        dat geen bewijs vond dat bamboe comfortabeler is dan katoen. Hoe een
        shirt draagt, hangt ook af van de dikte, de pasvorm en je eigen smaak.
      </p>

      <h2>Waarom wij mengen</h2>
      <p>
        Ons shirt bestaat uit {COMPOSITION}. De viscose maakt het zacht, het
        katoen geeft stevigheid en het elastaan laat het meerekken. Je vindt het
        in vier modellen bij onze{" "}
        <LocalizedClientLink href="/store">
          bamboe T-shirts voor heren
        </LocalizedClientLink>
        .
      </p>
    </ArticleTemplate>
  )
}
