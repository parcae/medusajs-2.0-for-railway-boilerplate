import { COMPANY } from "@modules/policies/templates"
import { getBaseURL, getStoreName } from "./env"
import { FREE_SHIPPING_FROM, HANDLING_DAYS, SHIPPING_TO } from "./packs"

/**
 * schema.org data about the shop itself rather than one product: who sells,
 * what shipping costs and how returns work. Google reads the return policy
 * and shipping costs for its product listings, and AI assistants quote them
 * when a shopper asks about delivery or returns. Without them both guess, or
 * leave the shop out of answers that need them.
 *
 * Every value repeats what the site already promises on /shipping, /returns
 * and in the terms, from the same constants where those exist. A schema value
 * that drifts from the page is a promise made in the owner's name that the
 * page does not back, so change them together.
 */

const countries = Object.keys(SHIPPING_TO).map((code) => code.toUpperCase())

// 14 days from receipt, returned by post at the customer's cost, refunded in
// full (/returns). `ReturnFeesCustomerResponsibility` is Google's value for
// "the customer pays the return shipping, at a cost we do not set", which is
// why there is no `returnShippingFeesAmount`.
export const MERCHANT_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: countries,
  returnPolicyCountry: "NL",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
  refundType: "https://schema.org/FullRefund",
}

const days = ([min, max]: [number, number]) => ({
  "@type": "QuantitativeValue",
  minValue: min,
  maxValue: max,
  unitCode: "DAY",
})

/**
 * One OfferShippingDetails per country the region ships to, for an offer of
 * `price`. A pack is bought on its own, so its own price decides whether it
 * clears the free shipping threshold: a 4-pack ships free, a single shirt
 * does not. Countries without a rate in SHIPPING_TO are left out rather than
 * given a made-up one.
 */
export const buildShippingDetails = ({
  price,
  currency,
  regionCountries,
}: {
  price: number
  currency: string
  regionCountries: string[]
}) =>
  regionCountries
    .map((code) => code.toLowerCase())
    .filter((code) => SHIPPING_TO[code])
    .map((code) => {
      const country = SHIPPING_TO[code]
      return {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: (price >= FREE_SHIPPING_FROM ? 0 : country.price).toFixed(2),
          currency,
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: code.toUpperCase(),
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: days(HANDLING_DAYS),
          transitTime: days(country.transitDays),
        },
      }
    })

// The shop's public profiles, as full URLs. Assistants use `sameAs` to tie
// the site to its social accounts. Left empty until the URLs are confirmed
// rather than guessed.
const SOCIAL_PROFILES: string[] = []

/**
 * The shop as an OnlineStore (a kind of Organization), for the homepage. The
 * legal details are the ones the footer and the policy pages already show
 * (COMPANY), so this states nothing a visitor cannot read on the site.
 */
export const buildOrganizationStructuredData = () => {
  const base = getBaseURL().replace(/\/+$/, "")
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${base}/#organization`,
    name: getStoreName(),
    legalName: COMPANY.legalName,
    url: base,
    logo: `${base}/logo-bamboo-first.png`,
    email: COMPANY.email,
    vatID: COMPANY.vat,
    identifier: {
      "@type": "PropertyValue",
      propertyID: "KvK",
      value: COMPANY.kvk,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.street,
      postalCode: COMPANY.postcode,
      addressLocality: COMPANY.city,
      addressCountry: "NL",
    },
    areaServed: countries,
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
    hasMerchantReturnPolicy: {
      ...MERCHANT_RETURN_POLICY,
      merchantReturnLink: `${base}/nl/returns`,
    },
  }
}
