import Image from "next/image"
import { Button } from "@medusajs/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { currentSeason, seasonalCopy } from "@lib/util/season"
import { FREE_SHIPPING_FROM, PackPrice, money } from "@lib/util/packs"
import { PaymentMethodsText } from "@modules/common/components/payment-methods"

// Hero photo: the brand model in the white round-neck shirt, on the same warm
// grey as the packshots. Hosted on Cloudinary (folder bamboofirst/model-v2);
// swap the URL to change it. The catalogue thumbnail stays as a fallback.
const HERO_IMAGE =
  "https://res.cloudinary.com/u9t3eaxv/image/upload/c_crop,h_2200,w_1760,x_0,y_0/c_limit,w_1200/f_auto/q_auto/v1796637403/bamboofirst/model-v2/ronde-hals-slim-fit-1.jpg"

/**
 * The first screen: what it is, why it is better, and one obvious button.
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
      {/* Text gets the wider column on desktop and the photo is capped in
          height, so the USP bar below stays above the fold on a laptop. A
          full-height portrait photo pushed it off screen and outweighed the
          message. On mobile the photo is landscape for the same reason: a
          portrait one pushed the button below the first screen. */}
      <div className="content-container grid grid-cols-1 small:grid-cols-12 items-center gap-6 small:gap-12 py-6 small:py-14">
        <div className="flex flex-col gap-y-4 small:gap-y-6 order-2 small:order-1 small:col-span-7">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            T-shirts van bamboevezel
          </p>
          <h1 className="text-3xl small:text-5xl font-bold leading-[1.1]">
            {currentSeason() === "warm"
              ? "Het basic shirt dat zachter, koeler en frisser draagt"
              : "Het basic shirt dat zachter, warmer en frisser draagt"}
          </h1>
          <p className="text-base small:text-lg text-brand-800/80 max-w-lg">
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
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brand-800/80">
            {twoPack ? (
              <li>
                <span className="inline-block rounded-full bg-brand-100 px-3 py-1 font-semibold text-brand-800">
                  2 shirts voor {money(twoPack.amount, twoPack.currency)}
                </span>
              </li>
            ) : (
              fromPrice && <li>Vanaf {fromPrice}</li>
            )}
            <li>Gratis verzending vanaf {money(FREE_SHIPPING_FROM)}</li>
            <li>Maten S t/m XXL</li>
            <li>
              Betalen met <PaymentMethodsText joiner="of" />
            </li>
          </ul>
        </div>
        <div className="order-1 small:order-2 small:col-span-5 relative aspect-[4/3] small:aspect-square w-full max-w-md mx-auto small:max-w-[520px] small:max-h-[520px] rounded-3xl overflow-hidden bg-brand-100">
          {HERO_IMAGE || image ? (
            <Image
              src={HERO_IMAGE || image!}
              alt="Man in een wit bamboe T-shirt van Bamboo First"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 520px"
              className="object-cover object-[center_15%]"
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
