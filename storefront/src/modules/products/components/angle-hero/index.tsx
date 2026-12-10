import { AdAngle, activeDeadline } from "@lib/util/ad-angles"

/**
 * The ad's promise, repeated at the top of the product page for a visitor who
 * came in through that ad. Kept to three short lines so the photos and the buy
 * box still start high on a phone. The product title stays the page's h1.
 */
const AngleHero = ({ angle }: { angle: AdAngle }) => {
  const deadline = activeDeadline(angle)
  return (
    <div
      className="content-container pt-4 small:pt-8 pb-2 small:pb-0"
      data-testid="angle-hero"
      data-angle={angle.key}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
        {angle.kicker}
      </p>
      <p className="mt-1 text-2xl small:text-4xl font-bold leading-tight max-w-3xl">
        {angle.headline}
      </p>
      <p className="mt-2 text-base text-brand-800/80 max-w-2xl">{angle.sub}</p>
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
