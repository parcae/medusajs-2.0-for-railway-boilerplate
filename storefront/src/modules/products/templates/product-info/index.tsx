import { HttpTypes } from "@medusajs/types"
import { Icon, type IconName } from "@modules/home/components/why-bamboo/icons"
import { seasonalCopy } from "@lib/util/season"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  // The three benefits that sell the shirt, right under the title where they
  // are read; the temperature one follows the season. The full list is in
  // "Waarom bamboe" further down the page.
  const HIGHLIGHTS: { icon: IconName; text: string }[] = [
    { icon: "thermo", text: seasonalCopy().highlight },
    { icon: "feather", text: "Zachter en gladder dan katoen" },
    { icon: "fresh", text: "Van nature fris, remt geurtjes" },
  ]

  return (
    <div id="product-info" className="flex flex-col gap-y-4">
      <div className="flex flex-col gap-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Bamboo First
        </p>
        <h1
          className="text-2xl small:text-3xl font-bold leading-tight"
          data-testid="product-title"
        >
          {product.title}
        </h1>
        {product.subtitle && (
          <p className="text-base text-brand-800/80">{product.subtitle}</p>
        )}
      </div>
      <ul className="flex flex-col gap-y-2">
        {HIGHLIGHTS.map((h) => (
          <li key={h.text} className="flex items-center gap-x-2.5 text-base">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-100 text-brand-700 shrink-0">
              <Icon name={h.icon} className="w-3.5 h-3.5" />
            </span>
            {h.text}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ProductInfo
