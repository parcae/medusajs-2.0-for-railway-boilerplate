import { clx } from "@medusajs/ui"

import { getProductsList } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * The four shirts are separate products (each has its own page, title and
 * EANs, as on bol.com), but to a shopper they are one shirt in four cuts. This
 * shows the cuts as two choices, neckline and fit, built from the halsvorm and
 * pasvorm metadata of the products in the same collection. A combination that
 * does not exist or is not published is simply not offered.
 */
export default async function ModelSwitcher({
  product,
  countryCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
}) {
  const neck = product.metadata?.halsvorm as string | undefined
  const fit = product.metadata?.pasvorm as string | undefined

  if (!product.collection_id || !neck || !fit) {
    return null
  }

  const siblings = await getProductsList({
    countryCode,
    queryParams: { collection_id: [product.collection_id], limit: 20 },
  }).then(({ response }) =>
    response.products.filter((p) => p.metadata?.halsvorm && p.metadata?.pasvorm)
  )

  const find = (n: string, f: string) =>
    siblings.find(
      (p) => p.metadata?.halsvorm === n && p.metadata?.pasvorm === f
    )

  const necks = unique(siblings.map((p) => p.metadata!.halsvorm as string))
  const fits = unique(siblings.map((p) => p.metadata!.pasvorm as string))

  if (necks.length < 2 && fits.length < 2) {
    return null
  }

  const rows: { label: string; current: string; choices: Choice[] }[] = [
    {
      label: "Hals",
      current: neck,
      choices: necks.map((n) => ({ value: n, target: find(n, fit) })),
    },
    {
      label: "Pasvorm",
      current: fit,
      choices: fits.map((f) => ({ value: f, target: find(neck, f) })),
    },
  ].filter((row) => row.choices.length > 1)

  // Kept quiet on purpose: two small segmented toggles side by side, so the
  // size choice and the button below stay the focus of the buy box.
  return (
    <div
      className="grid grid-cols-2 gap-x-3 gap-y-3"
      data-testid="model-switcher"
    >
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-y-1.5 min-w-0">
          <span className="text-xs text-brand-800/70">{row.label}</span>
          <div className="flex rounded-full bg-brand-50 p-0.5">
            {row.choices.map((choice) => {
              const selected = choice.value === row.current
              const className = clx(
                "flex-1 flex items-center justify-center h-8 px-2 rounded-full text-[13px] whitespace-nowrap transition-colors",
                selected
                  ? "bg-white text-brand-900 font-semibold shadow-sm"
                  : "text-brand-800/70 hover:text-brand-900"
              )
              if (selected || !choice.target) {
                return (
                  <span
                    key={choice.value}
                    className={clx(
                      className,
                      !choice.target && !selected && "opacity-40"
                    )}
                    aria-current={selected ? "true" : undefined}
                  >
                    {choice.value}
                  </span>
                )
              }
              return (
                <LocalizedClientLink
                  key={choice.value}
                  href={`/products/${choice.target.handle}`}
                  className={className}
                  scroll={false}
                >
                  {choice.value}
                </LocalizedClientLink>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

type Choice = { value: string; target?: HttpTypes.StoreProduct }

const unique = (values: string[]) => Array.from(new Set(values)).sort()
