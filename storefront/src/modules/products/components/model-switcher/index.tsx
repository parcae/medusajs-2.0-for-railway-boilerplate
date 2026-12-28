import { clx } from "@medusajs/ui"
import Image from "next/image"

import { getProductsList } from "@lib/data/products"
import { AdAngle, productPath } from "@lib/util/ad-angles"
import { cutPhoto } from "@lib/util/cut-photos"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import Pending from "./pending"

/**
 * The four shirts are separate products (each has its own page, title and
 * EANs, as on bol.com), but to a shopper they are one shirt in four cuts. This
 * shows the cuts as two choices, neckline and fit, built from the halsvorm and
 * pasvorm metadata of the products in the same collection. A combination that
 * does not exist or is not published is simply not offered.
 *
 * On a phone it is one choice between photos of the cuts instead: by the time
 * a shopper gets here the gallery has scrolled out of view, and "slim fit" says
 * little without a picture. On a desktop the large photo stands next to the
 * choice and changes with it, so more photos there would only distract.
 *
 * The links load the whole page of the other cuts ahead, so switching is
 * instant for most shoppers.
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

  // Only when every cut has its photo: a row with a gap reads as broken.
  const cuts = necks
    .flatMap((n) => fits.map((f) => find(n, f)))
    .filter((p): p is HttpTypes.StoreProduct => !!p)
  const photos = cuts.every((p) => cutPhoto(p))

  // Same small chips and label style as the size picker below it, so the
  // cut and the size read as one set of choices rather than two widgets. The
  // label sits next to its chips, and all chips are equally wide, so the two
  // rows line up as a small table and take half the height.
  return (
    <div data-testid="model-switcher">
      <div
        className={clx(
          "flex-col gap-y-2",
          photos ? "hidden small:flex" : "flex"
        )}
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
                  "relative flex items-center justify-center h-10 px-2 rounded-lg border text-sm whitespace-nowrap transition-colors",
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
                    prefetch
                  >
                    {choice.value}
                    <Pending />
                  </LocalizedClientLink>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {photos && (
        <div className="small:hidden" data-testid="model-photos">
          <p className="mb-2 text-sm">
            <span className="font-semibold">Model:</span> {neck.toLowerCase()},{" "}
            {fit.toLowerCase()}
          </p>
          <div className="grid grid-cols-4 gap-2 max-w-[440px]">
            {cuts.map((cut) => {
              const selected = cut.id === product.id
              const className = clx(
                "relative flex flex-col overflow-hidden rounded-lg border text-center text-[11px] min-[380px]:text-xs leading-snug",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50 text-brand-900 font-semibold"
                  : "border-brand-200 bg-white text-brand-900"
              )
              const content = (
                <>
                  <span className="relative block aspect-[4/5] w-full bg-brand-50">
                    {/* The name is right below it, so the photo needs no alt. */}
                    <Image
                      src={cutPhoto(cut)!}
                      alt=""
                      fill
                      sizes="104px"
                      className="object-cover"
                    />
                  </span>
                  <span className="py-1.5">
                    {sentenceCase(cut.metadata!.halsvorm as string)}
                    <br />
                    {sentenceCase(cut.metadata!.pasvorm as string)}
                  </span>
                </>
              )
              return selected ? (
                <span key={cut.id} className={className} aria-current="true">
                  {content}
                </span>
              ) : (
                <LocalizedClientLink
                  key={cut.id}
                  href={productPath(cut.handle, angle)}
                  className={className}
                  scroll={false}
                  prefetch
                >
                  {content}
                  <Pending />
                </LocalizedClientLink>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// "Ronde Hals" in the admin, "Ronde hals" on the page.
const sentenceCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()

type Choice = { value: string; target?: HttpTypes.StoreProduct }

const unique = (values: string[]) => Array.from(new Set(values)).sort()
