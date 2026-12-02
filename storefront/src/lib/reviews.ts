/**
 * Customer reviews shown on the product pages: the stars above the title and
 * the review block above "Bekijk ook de andere modellen". Both stay hidden
 * until real data is filled in here, because made up reviews or scores on a
 * live shop mislead shoppers and break consumer law. Use only genuine reviews
 * from real buyers, with the score and count they actually add up to.
 *
 * The four cuts are one shirt to a shopper, so the reviews are shared across
 * all of them; `model` says which cut the reviewer bought.
 */
export type Review = {
  name: string
  rating: 1 | 2 | 3 | 4 | 5
  text: string
  model?: string
  // Shown as written, e.g. "november 2026".
  date?: string
}

// Average score (out of 5) and the number of reviews it is based on.
export const REVIEW_SUMMARY: { rating: number; count: number } | null = null

// Three or four reviews for the block on the product page.
export const REVIEWS: Review[] = []
