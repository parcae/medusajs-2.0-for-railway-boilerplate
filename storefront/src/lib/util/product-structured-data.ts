import { HttpTypes } from "@medusajs/types"
import { isVariantInStock } from "./inventory"
import { REVIEWS, REVIEW_SUMMARY } from "@lib/reviews"
import { getStoreName } from "./env"

/**
 * schema.org Product data for a product page, as JSON-LD. Search engines and
 * AI assistants read price, stock and variants from it instead of guessing
 * from the rendered HTML. Taken from upstream's dtc-starter, with two things
 * left out:
 *
 * - `shippingDetails` and `hasMerchantReturnPolicy`. Upstream reads them from
 *   region metadata that its backend seeds. This template seeds no such
 *   values, and publishing a return window or a shipping rate the store owner
 *   never set would be a promise made in their name.
 */

// The store sells its own shirts, so the brand is its own name, as in the
// product feeds (lib/util/product-feed.ts). A product can name another brand
// in `metadata.brand`. Upstream leaves this out because a reseller would get
// a wrong brand; the page no longer prints the brand above the title, so this
// is where search engines and AI assistants read it.
const brandOf = (product: HttpTypes.StoreProduct) => {
  const own =
    typeof product.metadata?.brand === "string"
      ? product.metadata.brand.trim()
      : ""
  return { "@type": "Brand", name: own || getStoreName() }
}

const SCHEMA_IN_STOCK = "https://schema.org/InStock"
const SCHEMA_OUT_OF_STOCK = "https://schema.org/OutOfStock"

export const getPricedVariants = (product: HttpTypes.StoreProduct) =>
  (product.variants ?? []).filter(
    (variant) => variant.calculated_price?.calculated_amount != null
  )

// The same genuine reviews the page shows (lib/reviews.ts), so search engines
// can show the stars. Nothing is added while there are none.
const reviewData = () =>
  REVIEW_SUMMARY
    ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: REVIEW_SUMMARY.rating.toFixed(1),
          reviewCount: REVIEW_SUMMARY.count,
          bestRating: 5,
          worstRating: 1,
        },
        review: REVIEWS.map((review) => ({
          "@type": "Review",
          author: { "@type": "Person", name: review.name },
          reviewRating: {
            "@type": "Rating",
            ratingValue: review.rating,
            bestRating: 5,
          },
          reviewBody: review.text,
        })),
      }
    : {}

export const buildProductStructuredData = ({
  product,
  region,
  productUrl,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  productUrl: string
}) => {
  const currency = region.currency_code.toUpperCase()
  const images = (product.images ?? [])
    .map((image) => image.url)
    .filter(Boolean)
  if (!images.length && product.thumbnail) {
    images.push(product.thumbnail)
  }
  const description = product.description || product.title
  const optionTitles = new Map(
    (product.options ?? []).map((option) => [option.id, option.title])
  )

  const buildOffer = (variant: HttpTypes.StoreProductVariant, url: string) => ({
    "@type": "Offer",
    url,
    sku: variant.sku || undefined,
    price: variant.calculated_price!.calculated_amount!.toFixed(2),
    priceCurrency: currency,
    availability: isVariantInStock(variant)
      ? SCHEMA_IN_STOCK
      : SCHEMA_OUT_OF_STOCK,
    itemCondition: "https://schema.org/NewCondition",
  })

  const variants = getPricedVariants(product)

  if (variants.length <= 1) {
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      brand: brandOf(product),
      description,
      image: images,
      sku: variants[0]?.sku || undefined,
      url: productUrl,
      offers: variants[0] ? buildOffer(variants[0], productUrl) : undefined,
      ...reviewData(),
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: product.title,
    brand: brandOf(product),
    description,
    image: images,
    url: productUrl,
    productGroupID: product.id,
    ...reviewData(),
    variesBy: (product.options ?? []).map((option) => option.title),
    // Each variant's offer links `?v_id={variant}`, as upstream does, which
    // the product page reads to preselect it. The product feeds use the same
    // links, so Google sees one URL per variant in both places.
    hasVariant: variants.map((variant) => {
      return {
        "@type": "Product",
        name: `${product.title} - ${variant.title}`,
        sku: variant.sku || undefined,
        image: images[0],
        additionalProperty: (variant.options ?? []).map((value) => ({
          "@type": "PropertyValue",
          name: optionTitles.get(value.option_id ?? ""),
          value: value.value,
        })),
        offers: buildOffer(variant, `${productUrl}?v_id=${variant.id}`),
      }
    }),
  }
}

/** Serializes JSON-LD for a `<script>` tag without allowing `</script>` breakouts. */
export const toJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c")
