import { HttpTypes } from "@medusajs/types"
import { Icon, type IconName } from "@modules/home/components/why-bamboo/icons"
import { ReviewSummaryLine } from "@modules/products/components/reviews"
import { seasonalCopy } from "@lib/util/season"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

// "Bamboe T-shirt Heren – Ronde Hals – Regular Fit" reads as "Wit bamboe
// T-shirt heren": the cut is already in the choices right below, and the
// colour was nowhere to be seen. The cut stays in the heading for screen
// readers and search engines, or four pages would share one h1. A product
// without a colour or a cut in its title keeps its title as it is.
const splitTitle = (product: HttpTypes.StoreProduct) => {
  const colour = product.metadata?.kleur as string | undefined
  const [name, ...cut] = product.title.split(" – ")
  if (!colour || !cut.length) {
    return { name: product.title, cut: "" }
  }
  return {
    name: `${colour} ${name.toLowerCase().replace("t-shirt", "T-shirt")}`,
    cut: ` – ${cut.join(" – ")}`,
  }
}

/** Stars and title: the top of the buy box, with the price right below. */
const ProductInfo = ({ product }: ProductInfoProps) => {
  const { name, cut } = splitTitle(product)
  return (
    // The smaller sizes under 380px keep the title and each benefit on one line
    // on the many Android phones that are 360px wide.
    <div id="product-info" className="flex flex-col gap-y-1">
      <ReviewSummaryLine />
      <h1
        className="text-[1.4rem] min-[380px]:text-2xl small:text-[1.6rem] font-bold leading-tight"
        data-testid="product-title"
      >
        {name}
        {cut && <span className="sr-only">{cut}</span>}
      </h1>
    </div>
  )
}

/**
 * The three things that set bamboo apart, read right after the price. Many
 * shoppers do not know what the fabric does, so each has a word to scan and a
 * line that says what it means for the wearer. Comfort leads: it is what
 * people notice first when they put the shirt on. The full story is in "Waarom
 * bamboe" further down the page. The same three for every ad: the ad's own
 * promise is already in the headline above the photo.
 */
export const ProductHighlights = () => {
  const highlights: { icon: IconName; title: string; text: string }[] = [
    {
      icon: "skin",
      title: "Heerlijk comfortabel",
      text: "Soepele stof die met je meebeweegt",
    },
    {
      icon: "thermo",
      title: "Temperatuurregulerend",
      text: seasonalCopy().whyTitle,
    },
    {
      icon: "feather",
      title: "Zijdezacht",
      text: "Gladde bamboevezel, zachter dan katoen",
    },
  ]
  return (
    <ul
      className="flex flex-col gap-y-3 small:gap-y-1"
      data-testid="product-highlights"
    >
      {highlights.map((h) => (
        <li key={h.title} className="flex items-center gap-x-3">
          <span className="flex items-center justify-center w-9 h-9 small:w-6 small:h-6 rounded-full bg-brand-100 text-brand-700 shrink-0">
            <Icon name={h.icon} className="w-5 h-5 small:w-3.5 small:h-3.5" />
          </span>
          {/* On one line on a desktop: with two lines each, the add to cart
              button fell just below the edge of a 13 inch laptop. */}
          <span className="flex flex-col small:flex-row small:items-baseline small:gap-x-2 leading-snug">
            <span className="text-base small:text-sm leading-snug font-semibold">
              {h.title}
            </span>
            <span className="text-[13px] min-[380px]:text-sm leading-snug text-brand-800">
              {h.text}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default ProductInfo
