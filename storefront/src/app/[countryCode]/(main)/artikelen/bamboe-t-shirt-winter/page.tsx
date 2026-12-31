import {
  articlePath,
  COTTON_ARTICLE,
  SHIRT_UNDER_ARTICLE,
  WINTER_ARTICLE,
} from "@lib/util/articles"
import ArticleTemplate, { articleMetadata } from "@modules/articles/templates"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata = articleMetadata(WINTER_ARTICLE)

export default async function WinterArticle({
  params,
}: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <ArticleTemplate
      article={WINTER_ARTICLE}
      countryCode={countryCode}
      answer="Ja, onder een trui, overhemd of vest is een bamboe T-shirt een fijne onderlaag. Het zit zacht op je huid en laat vocht door, zodat je minder snel klam wordt. De meeste warmte komt van de lagen eroverheen."
    >
      <h2>Houdt een T-shirt je warm?</h2>
      <p>
        Een beetje. Warmte blijft hangen in de lucht tussen en in je kleding, en
        daarom werken meerdere lagen beter dan één dikke. Een T-shirt is de
        eerste, dunne laag. Het houdt lucht vast bij je huid, en de trui
        eroverheen houdt die warmte binnen.
      </p>

      <h2>Waarom bamboe als onderlaag?</h2>
      <p>
        Ook in de winter zweet je: op de fiets, in een volle trein of op een
        warm kantoor. Vocht dat in je kleding blijft zitten, voelt daarna koud
        aan. Bamboeviscose ademt en laat damp door, zodat het vocht onder je
        trui weg kan. In{" "}
        <LocalizedClientLink href={articlePath(COTTON_ARTICLE)}>
          bamboe of katoen
        </LocalizedClientLink>{" "}
        lees je hoe de twee stoffen verschillen.
      </p>

      <h2>Zo draag je het in laagjes</h2>
      <ul>
        <li>
          <strong>Op kantoor:</strong> T-shirt met daarover een overhemd of
          dunne trui
        </li>
        <li>
          <strong>Buiten:</strong> T-shirt, warme trui en een jas die wind
          tegenhoudt
        </li>
        <li>
          <strong>Thuis:</strong> T-shirt met een vest dat je makkelijk uittrekt
        </li>
      </ul>
      <p>
        Kies slim fit als onderlaag. Die sluit aan op je lichaam en plooit
        minder onder een trui. Onder een overhemd let je ook op{" "}
        <LocalizedClientLink href={articlePath(SHIRT_UNDER_ARTICLE)}>
          de juiste hals
        </LocalizedClientLink>
        .
      </p>

      <h2>En als het weer warm wordt?</h2>
      <p>
        Dan draag je hetzelfde shirt los. Omdat de stof lucht en vocht doorlaat,
        kan zweet in de zomer makkelijk verdampen. Je vindt alle modellen bij
        onze{" "}
        <LocalizedClientLink href="/store">
          bamboe T-shirts voor heren
        </LocalizedClientLink>
        .
      </p>
    </ArticleTemplate>
  )
}
