import { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import { resolveIntegrationOptions } from '@gorgo/medusa-integration'
import { getMollie } from '@gorgo/medusa-payment-mollie/lib/mollie-client'

/**
 * The Mollie payment methods the checkout can offer, with Mollie's own logos.
 *
 * Asked from Mollie rather than kept as a list in the storefront: a method
 * shown in the checkout but switched off in the Mollie profile makes creating
 * the payment fail, and the buyer is stuck. Mollie answers with the methods
 * that are active on the profile and available for this amount, currency and
 * billing country, so the checkout shows exactly what will work.
 *
 * Public (publishable key only, like every /store route): it returns nothing
 * that Mollie's own payment page would not show the same buyer.
 */

// The instance id medusa-config.js gives the Mollie integration.
const MOLLIE_INTEGRATION_ID = 'mollie-1'

type Method = { id: string; description: string; image: string | null }

// Mollie's answer changes only when the merchant switches a method on or off,
// so a few minutes of cache keeps the checkout from waiting on Mollie.
const CACHE_MS = 5 * 60 * 1000
const cache = new Map<string, { at: number; methods: Method[] }>()

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  if (!process.env.INTEGRATION_ENCRYPTION_KEY) {
    return res.json({ methods: [] })
  }

  const query = req.query as Record<string, string | undefined>
  const country = /^[a-z]{2}$/i.test(query.country ?? '')
    ? query.country!.toUpperCase()
    : 'NL'
  const currency = /^[a-z]{3}$/i.test(query.currency ?? '')
    ? query.currency!.toUpperCase()
    : 'EUR'
  const amount = Number(query.amount)
  const value = Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : undefined

  const key = `${country}:${currency}:${value ?? ''}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) {
    return res.json({ methods: hit.methods })
  }

  try {
    const options = await resolveIntegrationOptions({
      identifier: 'mollie',
      instance_id: MOLLIE_INTEGRATION_ID,
    })
    const response = await getMollie(options.apiKey).methods.list({
      billingCountry: country,
      locale: country === 'BE' ? 'nl_BE' : 'nl_NL',
      ...(value ? { amount: { value, currency } } : {}),
    })
    const methods: Method[] = (response?.embedded?.methods ?? []).map((m: any) => ({
      id: m.id,
      description: m.description,
      image: m.image?.svg ?? m.image?.size2x ?? null,
    }))
    cache.set(key, { at: Date.now(), methods })
    res.json({ methods })
  } catch (error) {
    // An empty list sends the checkout back to Mollie's own method page,
    // which still works, rather than breaking the checkout.
    const logger = req.scope.resolve('logger')
    logger.warn(
      `Mollie methods could not be listed: ${error instanceof Error ? error.message : String(error)}`
    )
    res.json({ methods: [] })
  }
}
