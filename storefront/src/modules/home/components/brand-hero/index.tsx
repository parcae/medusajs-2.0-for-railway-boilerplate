import Image from "next/image"
import { Button } from "@medusajs/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { currentSeason, seasonalCopy } from "@lib/util/season"
import { FREE_SHIPPING_FROM, PackPrice, money } from "@lib/util/packs"

/**
 * The first screen: what it is, why it is better, and one obvious button. The
 * photo is the thumbnail of the first shirt in the catalogue, so it changes
 * with the product photos in the admin and never needs its own upload.
 */
export default function BrandHero({
  image,
  fromPrice,
  packs = [],
}: {
  image?: string | null
  fromPrice?: string | null
  packs?: PackPrice[]
}) {
  const twoPack = packs.find((p) => p.count === 2)
  return (
    <section className="bg-cream">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 items-center gap-10 py-12 small:py-20">
        <div className="flex flex-col gap-y-6 order-2 small:order-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            T-shirts van bamboevezel
          </p>
          <h1 className="text-4xl small:text-5xl font-bold leading-[1.1]">
            {currentSeason() === "warm"
              ? "Het basic shirt dat zachter, koeler en frisser draagt"
              : "Het basic shirt dat zachter, warmer en frisser draagt"}
          </h1>
          <p className="text-lg text-brand-800/80 max-w-lg">
            Wit heren T-shirt van bamboe. Gladder dan katoen,{" "}
            {seasonalCopy().heroLine} en getest op schadelijke stoffen. In slim
            fit en regular fit, met ronde hals of v-hals.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <LocalizedClientLink href="/store">
              <Button
                size="xlarge"
                className="px-8"
                data-testid="hero-shop-button"
              >
                Shop de T-shirts
              </Button>
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/#waarom-bamboe"
              className="text-sm font-semibold underline underline-offset-4 text-brand-700 hover:text-brand-800"
            >
              Waarom bamboe?
            </LocalizedClientLink>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-800/80">
            {twoPack ? (
              <li>
                <span className="font-semibold text-brand-800">
                  2 shirts voor {money(twoPack.amount, twoPack.currency)}
                </span>
              </li>
            ) : (
              fromPrice && <li>Vanaf {fromPrice}</li>
            )}
            <li>Gratis verzending vanaf {money(FREE_SHIPPING_FROM)}</li>
            <li>Maten S t/m XXL</li>
            <li>Betalen met iDEAL of Bancontact</li>
          </ul>
        </div>
        <div className="order-1 small:order-2 relative aspect-[4/5] w-full max-w-md mx-auto small:max-w-none rounded-3xl overflow-hidden bg-brand-100">
          {image ? (
            <Image
              src={image}
              alt="Man in een wit bamboe T-shirt van Bamboo First"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover object-top"
            />
          ) : (
            <Image
              src="/icon-512.png"
              alt=""
              fill
              className="object-contain p-16 opacity-60"
            />
          )}
        </div>
      </div>
    </section>
  )
}
