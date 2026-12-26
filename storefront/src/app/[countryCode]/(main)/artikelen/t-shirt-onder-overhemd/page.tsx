import {
  articlePath,
  SHIRT_UNDER_ARTICLE,
  STAINS_ARTICLE,
} from "@lib/util/articles"
import { COMPOSITION } from "@lib/util/origin"
import ArticleTemplate, { articleMetadata } from "@modules/articles/templates"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata = articleMetadata(SHIRT_UNDER_ARTICLE)

export default async function ShirtUnderArticle({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <ArticleTemplate
      article={SHIRT_UNDER_ARTICLE}
      countryCode={countryCode}
      answer="Kies een V-hals als je het bovenste knoopje open draagt, want dan blijft het T-shirt uit het zicht. Kies een ronde hals als je het overhemd helemaal dichtknoopt, bijvoorbeeld met een das. Neem in beide gevallen slim fit, zodat de stof niet plooit."
    >
      <h2>V-hals of ronde hals?</h2>
      <p>
        Kijk naar hoe je je overhemd draagt. Met één of twee knoopjes open zie
        je de rand van een ronde hals meteen zitten. Een V-hals loopt lager
        door en blijft daardoor verborgen.
      </p>
      <ul>
        <li>
          <strong>Knoopje open:</strong> V-hals
        </li>
        <li>
          <strong>Dichtgeknoopt of met das:</strong> ronde hals of V-hals
        </li>
        <li>
          <strong>Overhemd open over je T-shirt:</strong> ronde hals, want dan
          mag je het shirt zien
        </li>
      </ul>

      <h2>Slim fit of regular fit?</h2>
      <p>
        Onder een overhemd werkt slim fit het best. Het shirt volgt je lichaam,
        dus er zit minder losse stof die onder je overhemd kan plooien. Regular
        fit is prettiger als je het T-shirt ook vaak los draagt.
      </p>

      <h2>Zie je een wit T-shirt door een wit overhemd?</h2>
      <p>
        Door een dun wit overhemd vaak wel. Je ziet dan vooral de rand van de
        mouw en de hals, omdat wit afsteekt tegen je huid. Bij een dikkere stof,
        een lichte kleur of een print valt dat veel minder op. Moet het onder
        een dun wit overhemd echt onzichtbaar zijn, dan is een huidskleurig
        shirt de betere keuze. Dat verkopen wij niet.
      </p>
      <p>
        Onder een donker overhemd schijnt wit meestal niet door. Je ziet het dan
        alleen bij de hals, en dat los je op met een V-hals.
      </p>

      <h2>Waarom een T-shirt onder je overhemd?</h2>
      <p>
        Het T-shirt vangt zweet en deodorant op voordat die in je overhemd
        trekken. Dat scheelt{" "}
        <LocalizedClientLink href={articlePath(STAINS_ARTICLE)}>
          gele vlekken onder de oksels
        </LocalizedClientLink>
        . Het zit bovendien zachter op je huid dan een geweven overhemd, en in
        de winter is het een extra laag.
      </p>

      <h2>Welk shirt van ons past hierbij?</h2>
      <p>
        Onder een overhemd raden we de{" "}
        <LocalizedClientLink href="/products/bamboe-t-shirt-heren-v-hals-slim-fit">
          slim fit met V-hals
        </LocalizedClientLink>{" "}
        aan. Draag je altijd een das, dan kan de{" "}
        <LocalizedClientLink href="/products/bamboe-t-shirt-heren-ronde-hals-slim-fit">
          slim fit met ronde hals
        </LocalizedClientLink>{" "}
        ook. Beide zijn wit en gemaakt van {COMPOSITION}.
      </p>
    </ArticleTemplate>
  )
}
