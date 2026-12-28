import { clx } from "@medusajs/ui"

import { REVIEWS, REVIEW_SUMMARY } from "@lib/reviews"

const formatRating = (rating: number) =>
  rating.toLocaleString("nl-NL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })

export const Stars = ({
  rating,
  className,
}: {
  rating: number
  className?: string
}) => (
  <span
    className={clx("inline-flex gap-x-0.5 text-amber-500", className)}
    aria-hidden
  >
    {[1, 2, 3, 4, 5].map((i) => {
      // Fill each star for the part of the score it covers, so 4,6 shows
      // four full stars and one that is 60 percent full.
      const fill = Math.max(0, Math.min(1, rating - (i - 1)))
      return (
        <span key={i} className="relative inline-block w-4 h-4">
          <StarShape className="absolute inset-0 text-brand-100" />
          <span
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${fill * 100}%` }}
          >
            <StarShape className="w-4 h-4" />
          </span>
        </span>
      )
    })}
  </span>
)

const StarShape = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
  </svg>
)

/**
 * The line above the product title: stars and score, linking down to
 * the review block. Renders nothing until lib/reviews.ts has a real summary.
 * The score stands without the number of reviews, by the owner's choice; the
 * JSON-LD keeps the number, because Google ignores a score without one.
 */
export const ReviewSummaryLine = () => {
  if (!REVIEW_SUMMARY) {
    return null
  }
  const { rating } = REVIEW_SUMMARY
  return (
    <a
      href="#reviews"
      className="inline-flex items-center gap-x-2 text-sm text-brand-800/80 hover:text-brand-900 w-fit"
      aria-label={`Beoordeeld met ${formatRating(rating)} van 5 sterren`}
    >
      <Stars rating={rating} />
      <span>
        <span className="font-semibold text-brand-900">
          {formatRating(rating)}
        </span>{" "}
        / 5
      </span>
    </a>
  )
}

/**
 * Three or four reviews above the other cuts. Renders nothing until
 * lib/reviews.ts holds real reviews.
 */
export default function ProductReviews() {
  if (!REVIEWS.length) {
    return null
  }
  const shown = REVIEWS.slice(0, 4)

  return (
    <section id="reviews" className="content-container py-16 small:py-24 scroll-mt-32">
      <div className="flex flex-col small:flex-row small:items-end small:justify-between gap-4 mb-8">
        <h2 className="text-2xl small:text-3xl font-bold">
          Wat klanten zeggen
        </h2>
        {REVIEW_SUMMARY && (
          <div className="flex items-center gap-x-3">
            <Stars rating={REVIEW_SUMMARY.rating} />
            <span className="text-sm text-brand-800/80">
              <span className="font-semibold text-brand-900">
                {formatRating(REVIEW_SUMMARY.rating)}
              </span>{" "}
              / 5
            </span>
          </div>
        )}
      </div>
      <ul
        className={clx(
          "grid grid-cols-1 gap-4",
          shown.length === 4 ? "small:grid-cols-4" : "small:grid-cols-3"
        )}
      >
        {shown.map((review, i) => (
          <li
            key={i}
            className="flex flex-col gap-y-3 rounded-2xl bg-white border border-brand-100 p-6"
          >
            <Stars rating={review.rating} />
            <p className="text-base leading-relaxed text-brand-900/90 flex-1">
              {review.text}
            </p>
            <div className="text-sm">
              <p className="font-semibold">{review.name}</p>
              {(review.model || review.date) && (
                <p className="text-brand-800/70">
                  {[review.model, review.date].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
