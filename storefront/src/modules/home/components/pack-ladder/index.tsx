import { clx } from "@medusajs/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  FREE_SHIPPING_FROM,
  PackPrice,
  money,
  packLabel,
} from "@lib/util/packs"

/**
 * The price ladder on the homepage, before the shirts: a shopper who would
 * leave over one shirt at full price sees first that two or four cost less
 * per shirt. Prices are the cheapest per pack across the shirts in the
 * collection, so they follow the admin. The tiles lead to the collection
 * below; the pack itself is chosen on the product page, where the 2-pack is
 * already selected.
 */
export default function PackLadder({ packs }: { packs: PackPrice[] }) {
  if (packs.length < 2) {
    return null
  }
  const cheapestPerShirt = Math.min(...packs.map((p) => p.perShirt))

  return (
    <section className="content-container py-14 small:py-20">
      <div className="max-w-2xl mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
          Voordeelpacks
        </p>
        <h2 className="text-3xl small:text-4xl font-bold leading-tight">
          Hoe meer shirts, hoe voordeliger
        </h2>
        <p className="mt-3 text-brand-800/80">
          Elk model is er als los shirt, in een 2-pack en in een 4-pack, in
          dezelfde maat. Gratis verzending vanaf {money(FREE_SHIPPING_FROM)}.
        </p>
      </div>
      <ul className="grid grid-cols-1 xsmall:grid-cols-3 gap-4 small:gap-6">
        {packs.map((pack) => {
          const highlight = pack.value === "2-pack"
          const tag =
            pack.count > 1 && pack.perShirt === cheapestPerShirt
              ? "Voordeligst"
              : highlight
              ? "Aanbevolen"
              : null
          return (
            <li key={pack.value}>
              <LocalizedClientLink
                href="/#collectie"
                className={clx(
                  "relative flex h-full flex-col items-center gap-y-1 rounded-2xl border p-6 text-center transition-colors",
                  highlight
                    ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50"
                    : "border-brand-200 bg-white hover:border-brand-500"
                )}
                data-testid="pack-ladder-tile"
              >
                {tag && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-700 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                    {tag}
                  </span>
                )}
                <span className="text-lg font-semibold">
                  {packLabel(pack.count)}
                </span>
                <span className="text-3xl font-bold font-display">
                  {money(pack.amount, pack.currency)}
                </span>
                <span className="text-sm text-brand-800/80">
                  {money(pack.perShirt, pack.currency)} per shirt
                </span>
                {pack.saving > 0 && (
                  <span className="text-sm font-semibold text-brand-700">
                    Bespaar {money(pack.saving, pack.currency)} ten opzichte van
                    losse shirts
                  </span>
                )}
                <span className="mt-2 text-sm text-brand-800/80">
                  {pack.amount >= FREE_SHIPPING_FROM
                    ? "Gratis verzending"
                    : "+ verzending"}
                </span>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
