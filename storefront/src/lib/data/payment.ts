import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { cache } from "react"
import { getCacheDirectives } from "./cookies"

// See the note in regions.ts for why this is a client.fetch call rather than
// the sdk.store.* helper.
export const listCartPaymentMethods = cache(async function (regionId: string) {
  return sdk.client
    .fetch<HttpTypes.StorePaymentProviderListResponse>(
      "/store/payment-providers",
      {
        method: "GET",
        query: { region_id: regionId },
        ...(await getCacheDirectives("payment_providers")),
      }
    )
    .then(({ payment_providers }) => payment_providers)
    .catch(() => {
      return null
    })
})

export type MollieMethod = {
  id: string
  description: string
  image: string | null
}

/**
 * The Mollie methods that are switched on and available for this cart, with
 * Mollie's logos (backend src/api/store/mollie/methods). Empty when Mollie is
 * off or cannot be reached; the checkout then leaves the choice to Mollie.
 */
export const listMollieMethods = cache(async function (
  countryCode: string,
  currencyCode: string,
  amount: number
) {
  return sdk.client
    .fetch<{ methods: MollieMethod[] }>("/store/mollie/methods", {
      method: "GET",
      query: { country: countryCode, currency: currencyCode, amount },
      cache: "no-store",
    })
    .then(({ methods }) => methods ?? [])
    .catch(() => [] as MollieMethod[])
})
