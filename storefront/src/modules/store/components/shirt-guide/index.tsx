import { getProductsList } from "@lib/data/products"
import { COMPOSITION } from "@lib/util/origin"
import { FREE_SHIPPING_FROM, money, packPrices } from "@lib/util/packs"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Helps choose between the shirts, below the grid on /store. The page had only
 * the product cards, which gave shoppers and search engines nothing to tell
 * the four apart by. Prices come from the variants, like everywhere else.
 */
export default async function ShirtGuide({
  countryCode,
}: {
  countryCode: string
}) {
  const { response } = await getProductsList({
    countryCode,
    queryParams: { limit: 100 },
  })
  const packs = packPrices(response.products)
  const single = packs.find((p) => p.count === 1)
  const multi = packs.filter((p) => p.count > 1)

  const choices = [
    {
      title: "Slim fit of regular fit?",
      text: "Slim fit is getailleerd en blijft glad onder een overhemd of trui. Regular fit heeft meer ruimte in schouders en romp en draagt fijn als los T-shirt.",
    },
    {
      title: "Ronde hals of V-hals?",
      text: "Een ronde hals is de klassieke keuze als je het shirt los draagt. Een V-hals blijft uit het zicht onder een overhemd met een open bovenste knoop.",
    },
    ...(single && multi.length
      ? [
          {
            title: "Hoeveel shirts?",
            text: `Eén shirt kost ${money(single.amount, single.currency)}. ${multi
              .map(
                (p) =>
                  `In een ${p.count}-pack betaal je ${money(p.perShirt, p.currency)} per shirt.`
              )
              .join(" ")} Vanaf ${money(FREE_SHIPPING_FROM)} is de verzending gratis.`,
          },
        ]
      : []),
  ]

  return (
    <section className="bg-brand-50 py-16 small:py-20" data-testid="shirt-guide">
      <div className="content-container">
        <h2 className="text-3xl font-bold leading-tight">
          Welk bamboe T-shirt past bij jou?
        </h2>
        <p className="mt-4 mb-10 max-w-2xl text-brand-800/80">
          Alle shirts zijn wit en gemaakt van dezelfde stof: {COMPOSITION}. Je
          kiest dus alleen de pasvorm en de hals.
        </p>
        <ul className="grid grid-cols-1 small:grid-cols-3 gap-6">
          {choices.map((c) => (
            <li key={c.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-2">{c.title}</h3>
              <p className="text-sm leading-relaxed text-brand-800/80">
                {c.text}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-brand-800/80">
          Wassen kan op 40 °C, en het shirt mag op een lage stand in de droger.{" "}
          <LocalizedClientLink
            href="/herkomst"
            className="underline text-brand-700 hover:text-brand-800"
          >
            Lees meer over herkomst en materiaal
          </LocalizedClientLink>{" "}
          of bekijk{" "}
          <LocalizedClientLink
            href="/maatgids"
            className="underline text-brand-700 hover:text-brand-800"
          >
            alle maten in de maatgids
          </LocalizedClientLink>
        </p>
      </div>
    </section>
  )
}
