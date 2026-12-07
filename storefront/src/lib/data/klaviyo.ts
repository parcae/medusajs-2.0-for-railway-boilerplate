"use server"

import { getBaseURL } from "@lib/util/env"
import {
  KLAVIYO_EMAIL,
  cartEventProperties,
  klaviyoEnabled,
  trackKlaviyoEvent,
} from "@lib/util/klaviyo"
import { retrieveCart, updateCart } from "./cart"

const country = (code?: string | null) =>
  code && /^[a-z]{2}$/i.test(code) ? code.toLowerCase() : "nl"

/**
 * The shopper left the email field in the checkout with a valid address. The
 * email is saved on the cart in Medusa right away, so it is there even if they
 * never press the button, and Klaviyo gets "Started Checkout".
 */
export async function checkoutEmailEntered(email: string, countryCode: string) {
  const clean = email.trim()
  if (!KLAVIYO_EMAIL.test(clean)) {
    return
  }
  const cart = await retrieveCart()
  if (!cart?.items?.length) {
    return
  }
  if (cart.email !== clean) {
    await updateCart({ email: clean }).catch(() => null)
  }
  if (!klaviyoEnabled()) {
    return
  }
  const cc = country(cart.shipping_address?.country_code ?? countryCode)
  const data = cartEventProperties(cart, getBaseURL(), cc)
  await trackKlaviyoEvent({
    metric: "Started Checkout",
    email: clean,
    properties: data.properties,
    value: data.value,
    uniqueId: data.fingerprint("Started Checkout", clean),
  })
}

/** The shopper pressed Nu betalen and is on the way to Mollie. */
export async function checkoutPaymentStarted(countryCode: string) {
  if (!klaviyoEnabled()) {
    return
  }
  const cart = await retrieveCart()
  if (!cart?.email || !cart.items?.length) {
    return
  }
  const cc = country(cart.shipping_address?.country_code ?? countryCode)
  const data = cartEventProperties(cart, getBaseURL(), cc)
  await trackKlaviyoEvent({
    metric: "Checkout Payment Started",
    email: cart.email,
    properties: data.properties,
    value: data.value,
    // Each attempt counts: a second try after a failed payment restarts the
    // abandoned checkout flow, which is what should happen.
    uniqueId: `${data.fingerprint(
      "Checkout Payment Started",
      cart.email
    )}:${Date.now()}`,
  })
}
