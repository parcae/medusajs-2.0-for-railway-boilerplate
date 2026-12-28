import { clx } from "@medusajs/ui"

import { getProductsList } from "@lib/data/products"
import { AdAngle, productPath } from "@lib/util/ad-angles"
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
  angle,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
  angle?: AdAngle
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

  // Same small chips and label style as the size picker below it, so the
  // cut and the size read as one set of choices rather than two widgets. The
  // label sits next to its chips, and all chips are equally wide, so the two
  // rows line up as a small table and take half the height.
  return (
    <div
      className="flex flex-col gap-y-2"
      data-testid="model-switcher"
    >
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-x-3">
          <span className="w-[68px] shrink-0 text-sm font-semibold">
            {row.label}
          </span>
          <div className="grid flex-1 grid-cols-2 gap-2">
            {row.choices.map((choice) => {
              const selected = choice.value === row.current
              const className = clx(
                "flex items-center justify-center h-10 px-2 rounded-lg border text-sm whitespace-nowrap transition-colors",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50 text-brand-900 font-semibold"
                  : "border-brand-200 bg-white text-brand-900 hover:border-brand-500"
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
                  href={productPath(choice.target.handle, angle)}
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
