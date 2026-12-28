import { HttpTypes } from "@medusajs/types"

import { AdAngle, activeDeadline } from "@lib/util/ad-angles"
import {
  FREE_SHIPPING_FROM,
  money,
  packLabel,
  packPrices,
} from "@lib/util/packs"

/**
 * The ad's promise, repeated at the top of the product page for a visitor who
 * came in through that ad. Kept to three short lines so the photos and the buy
 * box still start high on a phone. The product title stays the page's h1.
 *
 * An angle with a pack also repeats the ad's price here, because on a phone
 * the photos sit between this block and the buy box. The amounts come from the
 * variants, so they follow a price change in the admin.
 */
const AngleHero = ({
  angle,
  product,
}: {
  angle: AdAngle
  product: HttpTypes.StoreProduct
}) => {
  const deadline = activeDeadline(angle)
  const pack = angle.pack
    ? packPrices(product).find((p) => p.value === angle.pack)
    : undefined
  return (
    <div
      className="content-container pt-4 small:pt-5 pb-2 small:pb-0"
      data-testid="angle-hero"
      data-angle={angle.key}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
        {angle.kicker}
      </p>
      <p className="mt-1 text-2xl small:text-3xl font-bold leading-tight max-w-3xl">
        {angle.headline}
      </p>
      {/* The sub line and the price share a line on a desktop, to keep the
          button in the buy box below as high as possible. */}
      <div className="small:flex small:flex-wrap small:gap-x-4">
        <p className="mt-2 text-base text-brand-800/80 max-w-2xl">
          {angle.sub}
        </p>
        {pack && (
          <p className="mt-2 text-base font-semibold" data-testid="angle-pack">
            {packLabel(pack.count)} voor {money(pack.amount, pack.currency)}
            {" · "}
            {money(pack.perShirt, pack.currency)} per shirt
            {pack.amount >= FREE_SHIPPING_FROM && " · gratis verzonden"}
          </p>
        )}
      </div>
      {deadline && (
        <p
          className="mt-3 inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-800"
          data-testid="angle-deadline"
        >
          {deadline}
        </p>
      )}
    </div>
  )
}

export default AngleHero
