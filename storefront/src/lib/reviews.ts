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

// Three or four reviews for the block on the product page.
// Texts as the customers wrote them.
export const REVIEWS: Review[] = [
  {
    name: "Jeroen",
    rating: 5,
    text: "Heerlijke zachte shirts met een prima pasvorm",
    date: "maart 2026",
  },
  {
    name: "Ton",
    rating: 4,
    text: "Met dit warme weer is het fijn om een shirt aan te hebben dat verkoeld en ademt.",
    date: "juni 2026",
  },
  {
    name: "Vincent",
    rating: 5,
    text: "Fijne zachte stof, veel beter dan katoen. Mooi als ondershirt ook.",
    date: "september 2026",
  },
]

// Average score (out of 5) and the number of reviews it is based on, worked
// out from REVIEWS so the score can never drift from the reviews it claims to
// summarize. Add a review above and the stars follow.
export const REVIEW_SUMMARY: { rating: number; count: number } | null =
  REVIEWS.length
    ? {
        rating:
          REVIEWS.reduce((sum, review) => sum + review.rating, 0) /
          REVIEWS.length,
        count: REVIEWS.length,
      }
    : null
