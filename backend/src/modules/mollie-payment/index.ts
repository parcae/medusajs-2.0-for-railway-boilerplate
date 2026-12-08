import { AsyncLocalStorage } from 'node:async_hooks'
import { ModuleProviderExports } from '@medusajs/framework/types'
import molliePlugin from '@gorgo/medusa-payment-mollie/providers/payment-mollie'

/**
 * The Mollie provider from @gorgo/medusa-payment-mollie, with one addition: the
 * storefront may name the payment method (iDEAL, Bancontact, ...) the buyer
 * picked in our own checkout. Mollie then opens that method directly instead
 * of its own "choose a payment method" page, which looked like a second
 * checkout to shoppers.
 *
 * The plugin creates every payment without a method on purpose and drops any
 * session data key it does not know, so the method cannot simply be sent
 * along. Rather than patching node_modules, this subclasses the plugin's
 * service and adds `method` to the one Mollie call that creates a payment.
 * Everything else (webhook, authorize, capture, refunds, the admin settings)
 * is the plugin's own code, and the provider id stays pp_mollie_mollie.
 */

// A Mollie method id, such as ideal or creditcard. Which ones the checkout
// offers comes from Mollie itself (src/api/store/mollie/methods), so only the
// shape is checked here; Mollie refuses a method the profile does not have.
const METHOD_ID = /^[a-z0-9]{2,32}$/

const readMethod = (value: unknown): string | undefined =>
  typeof value === 'string' && METHOD_ID.test(value) ? value : undefined

// The method for the payment being created in this call. Provider instances
// are shared between requests, so it cannot live on `this`.
const requestedMethod = new AsyncLocalStorage<string | undefined>()

const PluginMollieService = (molliePlugin as unknown as ModuleProviderExports)
  .services[0] as any

class MollieMethodService extends PluginMollieService {
  static identifier = PluginMollieService.identifier

  async initiatePayment(input: any) {
    const { mollie_method, ...data } = input?.data ?? {}
    return requestedMethod.run(readMethod(mollie_method), () =>
      super.initiatePayment({ ...input, data })
    )
  }

  // A changed cart total makes the plugin replace the Mollie payment. The new
  // one keeps the method of the old one, which Mollie wrote into `method`.
  async updatePayment(input: any) {
    return requestedMethod.run(readMethod(input?.data?.method), () =>
      super.updatePayment(input)
    )
  }

  // The plugin only uses client.payments.create here.
  async createPayment(client: any, options: any, args: any) {
    const method = requestedMethod.getStore()
    if (!method) {
      return super.createPayment(client, options, args)
    }
    const payments = client.payments
    const withMethod = {
      payments: {
        create: (params: any) =>
          payments.create({
            ...params,
            paymentRequest: { ...params.paymentRequest, method },
          }),
      },
    }
    return super.createPayment(withMethod, options, args)
  }
}

const providerExport: ModuleProviderExports = {
  services: [MollieMethodService],
}

export default providerExport
