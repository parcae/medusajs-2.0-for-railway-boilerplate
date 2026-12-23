"use client"

import { paymentMethodsText } from "@lib/util/payment-methods"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState, useTransition } from "react"

import {
  initiatePaymentSession,
  placeOrder,
  retrieveCart,
  setShippingMethod,
  updateCart,
} from "@lib/data/cart"
import { login } from "@lib/data/customer"
import { checkoutEmailEntered, checkoutPaymentStarted } from "@lib/data/klaviyo"
import { metaAttribution } from "@lib/data/meta"
import { lineItemsForTracking, trackEvent } from "@lib/util/analytics"
import {
  isManual,
  isMollie,
  mollieSessionData,
  orderMollieMethods,
} from "@lib/constants"
import type { MollieMethod } from "@lib/data/payment"
import { convertToLocale } from "@lib/util/money"
import {
  groupByProfile,
  type Group,
} from "@modules/checkout/components/shipping"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Icon } from "@modules/home/components/why-bamboo/icons"
import Spinner from "@modules/common/icons/spinner"

import AddressFields, {
  type Address,
  type Errors,
  Field,
  emptyAddress,
  validateAddress,
} from "./address-fields"
import Summary from "./summary"

type Props = {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
  shippingOptions: HttpTypes.StoreCartShippingOption[]
  paymentMethods: { id: string }[]
  mollieMethods: MollieMethod[]
  cardBrandLogos?: { brand: string; src: string }[]
  countryCode: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Medusa keeps one address line; the parts are kept in its metadata so a
// returning shopper (or one coming back from a failed payment) gets the form
// back as they filled it in.
const toMedusa = (a: Address) => ({
  first_name: a.first_name.trim(),
  last_name: a.last_name.trim(),
  address_1: [
    a.street.trim(),
    a.house_number.trim(),
    a.addition.trim()
      ? a.country_code === "be"
        ? `bus ${a.addition.trim()}`
        : a.addition.trim()
      : "",
  ]
    .filter(Boolean)
    .join(" "),
  address_2: "",
  postal_code:
    a.country_code === "nl"
      ? a.postal_code
          .replace(/\s+/g, "")
          .toUpperCase()
          .replace(/^(\d{4})/, "$1 ")
      : a.postal_code.trim(),
  city: a.city.trim(),
  country_code: a.country_code,
  phone: a.phone.trim(),
  metadata: {
    street: a.street.trim(),
    house_number: a.house_number.trim(),
    addition: a.addition.trim(),
  },
})

const fromMedusa = (
  m:
    | HttpTypes.StoreCartAddress
    | HttpTypes.StoreCustomerAddress
    | null
    | undefined,
  fallbackCountry: string
): Address | null => {
  if (!m?.address_1 && !m?.first_name) {
    return null
  }
  const meta = (m.metadata ?? {}) as Record<string, string | undefined>
  const parsed = /^(.*?)\s+(\d+)\s*(.*)$/.exec(m.address_1 ?? "")
  return {
    first_name: m.first_name ?? "",
    last_name: m.last_name ?? "",
    country_code: m.country_code ?? fallbackCountry,
    postal_code: m.postal_code ?? "",
    street: meta.street ?? parsed?.[1] ?? m.address_1 ?? "",
    house_number: meta.house_number ?? parsed?.[2] ?? "",
    addition: meta.addition ?? parsed?.[3]?.replace(/^bus\s+/i, "") ?? "",
    city: m.city ?? "",
    phone: m.phone ?? "",
  }
}

/**
 * The whole checkout on one page, like Shopify's: contact, delivery address,
 * delivery method and payment, then one button that saves everything and
 * opens Mollie. No steps to click through, nothing hidden behind "next".
 */
export default function OnePageCheckout({
  cart,
  customer,
  shippingOptions,
  paymentMethods,
  mollieMethods,
  cardBrandLogos = [],
  countryCode,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const refresh = () => startTransition(() => router.refresh())

  const countries = useMemo(
    () =>
      (cart.region?.countries ?? [])
        .map((c) => c.iso_2)
        .filter((c): c is string => !!c)
        .sort((a, b) =>
          a === "nl" ? -1 : b === "nl" ? 1 : a.localeCompare(b)
        ),
    [cart.region]
  )
  // The cart keeps the country of the last checkout it was opened in, even
  // with no address filled in yet (the sync below writes it). One cart serves
  // /nl and /be, so a shopper who opened the checkout on /nl and then on /be
  // still got NL, with NL delivery and payment methods. Only an address the
  // shopper actually entered beats the country in the url.
  const enteredAddress =
    cart.shipping_address?.address_1 || cart.shipping_address?.first_name
  const defaultCountry =
    (enteredAddress ? cart.shipping_address?.country_code : null) ??
    (countries.includes(countryCode) ? countryCode : countries[0] ?? "nl")

  const [email, setEmail] = useState(cart.email ?? customer?.email ?? "")
  const [shipping, setShipping] = useState<Address>(
    () =>
      fromMedusa(cart.shipping_address, defaultCountry) ??
      fromMedusa(customer?.addresses?.[0], defaultCountry) ??
      emptyAddress(defaultCountry)
  )
  // Marketing email for buyers, on by default. Not consent in the GDPR sense
  // (that needs an active tick): this is the soft opt-in of art. 11.7 lid 3
  // Telecommunicatiewet, which lets a shop mail its own customers about
  // similar products if they can say no when they give their address. Only a
  // placed order acts on it (backend/src/subscribers/order-placed-klaviyo.ts),
  // so someone who abandons the checkout is never subscribed.
  const [marketingOptIn, setMarketingOptIn] = useState(
    cart.metadata?.marketing_opt_in !== false
  )
  const [billingSame, setBillingSame] = useState(true)
  const [billing, setBilling] = useState<Address>(
    () =>
      fromMedusa(cart.billing_address, defaultCountry) ??
      emptyAddress(defaultCountry)
  )
  const [errors, setErrors] = useState<Errors>({})
  const [billingErrors, setBillingErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Leaving the email field saves the email on the cart and tells Klaviyo,
  // for the abandoned cart email (lib/data/klaviyo.ts). Fire and forget: the
  // shopper never waits for it, and a failure only means no reminder.
  const emailEntered = (value: string) => {
    if (EMAIL.test(value.trim()) && cart.items?.length) {
      checkoutEmailEntered(value.trim(), countryCode).catch(() => {})
    }
  }

  // begin_checkout once per cart and browser session, not on every refresh
  // of this page (it refreshes itself after each change to the cart).
  useEffect(() => {
    const key = `bf_begin_checkout_${cart.id}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, "1")
    } catch {}
    trackEvent("begin_checkout", {
      currency: cart.currency_code,
      value: Number(cart.total ?? cart.item_total ?? 0),
      items: lineItemsForTracking(cart.items),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.id])

  // A signed-in shopper never leaves an email field, so the checkout counts
  // as started once it opens with their email.
  useEffect(() => {
    if (customer?.email) emailEntered(customer.email)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer?.email])

  // A shopper who logs in halfway gets their saved details, without losing
  // anything already typed.
  useEffect(() => {
    if (!customer) return
    setEmail((e) => e || customer.email)
    const saved = fromMedusa(customer.addresses?.[0], defaultCountry)
    if (saved) {
      setShipping((s) => (s.first_name || s.street ? s : saved))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer?.id])

  // The delivery options and their price depend on the country, and Medusa
  // reads that from the cart. Keep the cart's country in step with the form.
  const syncedCountry = useRef(cart.shipping_address?.country_code)
  useEffect(() => {
    if (syncedCountry.current === shipping.country_code) return
    syncedCountry.current = shipping.country_code
    updateCart({ shipping_address: { country_code: shipping.country_code } })
      .then(refresh)
      .catch(() => null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipping.country_code])

  // Delivery: one choice per shipping profile (see groupByProfile).
  const groups = groupByProfile(cart, shippingOptions)
  const chosenIds = new Set(
    (cart.shipping_methods ?? []).map((m) => m.shipping_option_id)
  )
  const chosen = groups.map((g) => g.options.find((o) => chosenIds.has(o.id)))
  const [pendingOption, setPendingOption] = useState<string | null>(null)

  const choose = async (optionId: string) => {
    setPendingOption(optionId)
    await setShippingMethod({ cartId: cart.id, shippingMethodId: optionId })
      .then(refresh)
      .catch(() => setFormError("Deze verzendmethode kon niet worden gekozen."))
      .finally(() => setPendingOption(null))
  }

  // Preselect the first (cheapest listed) option for any group that has none,
  // so the total includes shipping as soon as the country is known.
  const autoPicked = useRef<string | null>(null)
  useEffect(() => {
    const missing = groups.find((g, i) => !chosen[i] && g.options.length > 0)
    if (!missing || pendingOption) return
    const first = missing.options[0].id
    if (autoPicked.current === first) return
    autoPicked.current = first
    choose(first)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shippingOptions, cart.shipping_methods])

  const provider =
    paymentMethods.find((p) => isMollie(p.id))?.id ??
    paymentMethods.find((p) => isManual(p.id))?.id ??
    paymentMethods[0]?.id

  const paymentFailed = searchParams.get("payment") === "failed"

  // The method is chosen here, not on Mollie's page: the payment is created
  // for it, so Mollie opens iDEAL's bank choice (or the card form) directly.
  // Asked from Mollie (lib/data/payment.ts), so only methods that are switched
  // on are offered. With none, the buyer picks on Mollie's page as before.
  const methods = useMemo(
    () =>
      isMollie(provider)
        ? orderMollieMethods(mollieMethods, shipping.country_code)
        : [],
    [provider, mollieMethods, shipping.country_code]
  )
  const [method, setMethod] = useState<string | null>(null)
  const selectedMethod =
    methods.find((m) => m.id === method)?.id ?? methods[0]?.id

  const submit = async () => {
    setFormError(null)
    const nextErrors: Errors = { ...validateAddress(shipping) }
    if (!EMAIL.test(email.trim())) {
      nextErrors.email = "Vul een geldig e-mailadres in"
    }
    const nextBillingErrors = billingSame ? {} : validateAddress(billing)
    setErrors(nextErrors)
    setBillingErrors(nextBillingErrors)

    if (
      Object.keys(nextErrors).length ||
      Object.keys(nextBillingErrors).length
    ) {
      // Take the shopper to the first field that needs attention.
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('[aria-invalid="true"]')
          ?.focus()
      )
      return
    }
    if (chosen.some((c, i) => !c && groups[i].options.length)) {
      setFormError("Kies een verzendmethode.")
      return
    }
    if (!provider) {
      setFormError("Er is nog geen betaalmethode ingesteld voor dit land.")
      return
    }

    setSubmitting(true)
    try {
      const shippingAddress = toMedusa(shipping)
      // The Pixel cookies, IP and browser for the server-side Purchase event
      // (backend/src/subscribers/order-placed-meta.ts), only with marketing
      // consent. null clears what an earlier attempt saved, should the
      // shopper have withdrawn consent since.
      const metaCapi = await metaAttribution().catch(() => null)
      await updateCart({
        email: email.trim(),
        shipping_address: shippingAddress,
        billing_address: billingSame ? shippingAddress : toMedusa(billing),
        // Medusa copies the cart's metadata onto the order it creates.
        metadata: {
          ...(cart.metadata ?? {}),
          marketing_opt_in: marketingOptIn,
          meta_capi: metaCapi,
        },
      })

      // Medusa may drop a delivery method when the address changes; put back
      // the ones the shopper chose.
      let fresh = await retrieveCart()
      const kept = new Set(
        (fresh?.shipping_methods ?? []).map((m) => m.shipping_option_id)
      )
      for (const option of chosen) {
        if (option && !kept.has(option.id)) {
          await setShippingMethod({
            cartId: cart.id,
            shippingMethodId: option.id,
          })
        }
      }
      fresh = await retrieveCart()
      if (!fresh) throw new Error()
      trackEvent("add_payment_info", {
        currency: fresh.currency_code,
        value: Number(fresh.total ?? 0),
        items: lineItemsForTracking(fresh.items),
      })

      if (isMollie(provider)) {
        // Always a new Mollie payment. Reusing the session's checkout_url
        // looked safe but sent a buyer whose payment had failed straight
        // back to that failed payment: Mollie returned them at once and the
        // checkout showed the failure again without ever opening Mollie.
        // Medusa's session data cannot tell, because the plugin does not
        // write the failed status back. Starting a new session replaces the
        // old one; the plugin cancels its Mollie payment where Mollie allows
        // it and refunds it should it still be paid.
        const { payment_collection } = await initiatePaymentSession(fresh, {
          provider_id: provider,
          data: mollieSessionData(fresh, selectedMethod),
        })
        const created = payment_collection?.payment_sessions?.find((s) =>
          isMollie(s.provider_id)
        )
        const url =
          typeof created?.data?.checkout_url === "string"
            ? created.data.checkout_url
            : null
        if (!url) throw new Error()
        // For the abandoned checkout email. Awaited briefly, because leaving
        // the page can cancel a request still in flight; never longer than
        // a moment, so Mollie opens even when Klaviyo is slow.
        await Promise.race([
          checkoutPaymentStarted(countryCode).catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ])
        window.location.assign(url)
        return
      }

      await initiatePaymentSession(fresh, { provider_id: provider })
      await placeOrder()
    } catch (e: any) {
      // placeOrder redirects by throwing; let Next handle that.
      if (e?.digest?.startsWith?.("NEXT_REDIRECT")) throw e
      setFormError(
        "Het afrekenen is niet gelukt. Controleer je gegevens en probeer het opnieuw."
      )
      setSubmitting(false)
    }
  }

  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code: cart.currency_code })

  return (
    // Two halves as Shopify draws them: the form on white, the order on a
    // light grey panel that runs to the right edge and the bottom of the
    // window. The background split sits at the middle of the viewport, which
    // is where the two equal grid columns meet.
    <div className="small:min-h-[calc(100vh-5rem)] small:bg-[linear-gradient(90deg,#ffffff_50%,#F5F5F3_50%)]">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 pb-16 small:pb-0">
        {/* Sticky as a whole column, so the order stays in view while the
          form scrolls; the aside inside is only as tall as its content. */}
        <div className="small:col-start-2 small:row-start-1 small:sticky small:top-0 small:self-start small:pl-12 small:py-10 w-full small:max-w-[480px]">
          <Summary cart={cart} />
        </div>

        <div className="small:col-start-1 small:row-start-1 flex flex-col gap-y-8 pt-6 small:pt-10 small:pb-16 small:pr-12 max-w-[560px] w-full small:justify-self-end">
          {paymentFailed && (
            <div
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              role="alert"
            >
              De betaling is niet gelukt of afgebroken. Je bestelling staat nog
              klaar; probeer het hieronder opnieuw.
            </div>
          )}

          <Contact
            email={email}
            onEmailBlur={emailEntered}
            setEmail={setEmail}
            error={errors.email}
            customer={customer}
            onLoggedIn={refresh}
          />
          <label
            className="-mt-5 flex items-start gap-x-3 text-sm cursor-pointer"
            data-testid="marketing-opt-in"
          >
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-0.5 w-[18px] h-[18px] shrink-0 rounded border-grey-40 accent-brand-700"
            />
            <span>
              Stuur me af en toe nieuws en aanbiedingen van Bamboo First.
              <span className="block text-xs text-grey-50">
                Afmelden kan altijd, via de link in elke e-mail.
              </span>
            </span>
          </label>

          <Section title="Bezorgadres">
            <AddressFields
              value={shipping}
              onChange={setShipping}
              errors={errors}
              countries={countries}
              prefix="shipping"
              showPhone
            />
            <label className="flex items-center gap-x-3 mt-4 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
                className="w-[18px] h-[18px] rounded border-grey-40 accent-brand-700"
              />
              Factuuradres is hetzelfde als bezorgadres
            </label>
            {!billingSame && (
              <div className="mt-6">
                <h3 className="text-base font-semibold mb-4">Factuuradres</h3>
                <AddressFields
                  value={billing}
                  onChange={setBilling}
                  errors={billingErrors}
                  countries={countries}
                  prefix="billing"
                />
              </div>
            )}
          </Section>

          <Section title="Verzending">
            {groups.every((g) => !g.options.length) ? (
              <p className="text-sm text-brand-800/80">
                Kies je land om de verzendmogelijkheden te zien.
              </p>
            ) : (
              <div className="flex flex-col gap-y-5">
                {groups.map((group, i) => (
                  <ShippingChoice
                    key={group.profileId ?? i}
                    group={group}
                    chosen={chosen[i]}
                    pending={pendingOption}
                    onChoose={choose}
                    money={money}
                    showTitle={groups.length > 1}
                  />
                ))}
              </div>
            )}
          </Section>

          <Section title="Betaling">
            {isMollie(provider) && methods.length > 0 ? (
              <div className="flex flex-col gap-y-3">
                {/* One quiet list, as Shopify draws it: every row has its own
                thin border, overlapping its neighbour by a pixel, and only the
                outer corners are round. The selected row is lifted above the
                others so its green border is whole, corners included; an inset
                ring on square rows inside a rounded box was cut off there. */}
                <div
                  role="radiogroup"
                  aria-label="Betaalmethode"
                  className="flex flex-col"
                >
                  {methods.map((m) => {
                    const active = m.id === selectedMethod
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setMethod(m.id)}
                        data-testid={`payment-method-${m.id}`}
                        className={clx(
                          "relative -mt-px first:mt-0 first:rounded-t-lg last:rounded-b-lg border flex items-center gap-x-3 px-4 py-3.5 text-left transition-colors",
                          active
                            ? "z-10 border-brand-700 bg-brand-50"
                            : "border-grey-30 bg-white hover:bg-grey-5"
                        )}
                      >
                        <span
                          className={clx(
                            "w-4 h-4 shrink-0 rounded-full bg-white",
                            active
                              ? "border-[5px] border-brand-700"
                              : "border border-grey-40"
                          )}
                        />
                        <span className="flex-1">{m.description}</span>
                        {m.id === "creditcard" && cardBrandLogos.length > 0 ? (
                          <span className="flex items-center gap-x-1.5">
                            {cardBrandLogos.map((logo) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                key={logo.brand}
                                src={logo.src}
                                alt={logo.brand}
                                width={38}
                                height={24}
                                className="h-6 w-[38px] object-contain"
                              />
                            ))}
                          </span>
                        ) : (
                          m.image && (
                            // Mollie's own logo, served by Mollie. A plain img: the
                            // optimizer would need www.mollie.com in remotePatterns
                            // for a 1 kB SVG.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={m.image}
                              alt=""
                              width={32}
                              height={24}
                              className="h-6 w-8 object-contain"
                            />
                          )
                        )}
                      </button>
                    )
                  })}
                </div>
                <p className="text-sm text-brand-800/80">
                  Na het klikken op Nu betalen rond je de betaling af in de
                  beveiligde omgeving van Mollie.
                </p>
              </div>
            ) : isMollie(provider) ? (
              <div className="rounded-lg border border-brand-700 bg-brand-50/70 p-4 flex flex-col gap-y-3">
                <span className="flex items-center gap-x-3 font-medium">
                  <span className="w-4 h-4 rounded-full border-[5px] border-brand-700 bg-white" />
                  {paymentMethodsText(shipping.country_code)} en meer
                </span>
                <p className="text-sm text-brand-800/80">
                  Na het klikken op Nu betalen kies je je bank of betaalmethode
                  in de beveiligde omgeving van Mollie.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-brand-700 bg-brand-50/70 p-4 flex flex-col gap-y-3">
                <span className="flex items-center gap-x-3 font-medium">
                  <span className="w-4 h-4 rounded-full border-[5px] border-brand-700 bg-white" />
                  Testbetaling
                </span>
                <p className="text-sm text-brand-800/80">
                  Er wordt geen echte betaling gedaan.
                </p>
              </div>
            )}
          </Section>

          <div className="flex flex-col gap-y-4">
            {formError && (
              <p className="text-sm text-red-700" role="alert">
                {formError}
              </p>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="h-14 w-full rounded-lg bg-brand-700 text-white text-base font-semibold hover:bg-brand-800 disabled:opacity-70 flex items-center justify-center gap-x-2"
              data-testid="submit-order-button"
            >
              {submitting ? (
                <>
                  <Spinner /> Bezig…
                </>
              ) : (
                <>Nu betalen · {money(cart.total)}</>
              )}
            </button>
            <p className="flex items-center justify-center gap-x-2 text-sm text-brand-800/80">
              <Icon name="lock" className="w-4 h-4" /> Veilig betalen via Mollie
            </p>
            <p className="text-xs text-center text-brand-800/70">
              Door te bestellen ga je akkoord met onze{" "}
              <LocalizedClientLink href="/terms" className="underline">
                algemene voorwaarden
              </LocalizedClientLink>{" "}
              en ons{" "}
              <LocalizedClientLink href="/privacy" className="underline">
                privacybeleid
              </LocalizedClientLink>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const Section = ({
  title,
  aside,
  children,
}: {
  title: string
  // Something small at the right of the heading, like the login link.
  aside?: React.ReactNode
  children: React.ReactNode
}) => (
  <section className="flex flex-col">
    <div className="flex items-baseline justify-between gap-x-4 mb-3">
      <h2 className="text-xl font-bold text-grey-90">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
)

/**
 * E-mail first, with a quiet way in for returning customers: the password
 * field opens right here, so logging in never leaves the checkout.
 */
const Contact = ({
  email,
  setEmail,
  onEmailBlur,
  error,
  customer,
  onLoggedIn,
}: {
  email: string
  setEmail: (v: string) => void
  onEmailBlur: (v: string) => void
  error?: string
  customer: HttpTypes.StoreCustomer | null
  onLoggedIn: () => void
}) => {
  const [loginOpen, setLoginOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  if (customer) {
    return (
      <Section title="Contact">
        <p className="text-sm text-grey-60">
          Ingelogd als{" "}
          <span className="font-medium text-grey-90">{customer.email}</span>
        </p>
      </Section>
    )
  }

  const doLogin = async () => {
    setBusy(true)
    setLoginError(null)
    const form = new FormData()
    form.set("email", email.trim())
    form.set("password", password)
    const result = await login(null, form).catch(() => "error")
    setBusy(false)
    if (result) {
      setLoginError(
        "Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord."
      )
      return
    }
    onLoggedIn()
  }

  return (
    <Section
      title="Contact"
      aside={
        <button
          type="button"
          onClick={() => setLoginOpen(!loginOpen)}
          className="text-sm text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          {loginOpen ? "Doorgaan als gast" : "Inloggen"}
        </button>
      }
    >
      <div className="flex flex-col gap-y-3">
        <Field
          label="E-mailadres"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={(e) => onEmailBlur(e.target.value)}
          error={error}
        />
        {loginOpen ? (
          <div className="flex flex-col gap-y-3">
            <Field
              label="Wachtwoord"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {loginError && <p className="text-sm text-red-700">{loginError}</p>}
            <button
              type="button"
              onClick={doLogin}
              disabled={busy || !email || !password}
              className="h-12 rounded-lg border border-brand-700 text-brand-700 font-semibold hover:bg-brand-50 disabled:opacity-50"
            >
              {busy ? "Bezig…" : "Inloggen"}
            </button>
          </div>
        ) : (
          <p className="text-xs text-grey-50">
            Hier sturen we je orderbevestiging en track & trace naartoe.
          </p>
        )}
      </div>
    </Section>
  )
}

const ShippingChoice = ({
  group,
  chosen,
  pending,
  onChoose,
  money,
  showTitle,
}: {
  group: Group
  chosen?: HttpTypes.StoreCartShippingOption
  pending: string | null
  onChoose: (id: string) => void
  money: (n?: number | null) => string
  showTitle: boolean
}) => (
  <div
    className="flex flex-col gap-y-2"
    data-testid="delivery-options-container"
  >
    {showTitle && (
      <p className="text-sm font-medium">Voor {group.titles.join(", ")}</p>
    )}
    {group.options.length ? (
      <div className="flex flex-col">
        {group.options.map((option) => {
          const selected = option.id === chosen?.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => !selected && onChoose(option.id)}
              className={clx(
                "relative -mt-px first:mt-0 first:rounded-t-lg last:rounded-b-lg border flex items-center justify-between gap-x-3 px-4 py-3.5 text-left transition-colors",
                selected
                  ? "z-10 border-brand-700 bg-brand-50"
                  : "border-grey-30 bg-white hover:bg-grey-5"
              )}
              aria-pressed={selected}
              data-testid="delivery-option-radio"
            >
              <span className="flex items-center gap-x-3">
                <span
                  className={clx(
                    "w-4 h-4 rounded-full shrink-0",
                    selected
                      ? "border-[5px] border-brand-700 bg-white"
                      : "border border-grey-40 bg-white"
                  )}
                />
                <span className="font-medium">{option.name}</span>
              </span>
              <span className="text-sm font-medium flex items-center gap-x-2">
                {pending === option.id && <Spinner />}
                {money(option.amount)}
              </span>
            </button>
          )
        })}
      </div>
    ) : (
      <p className="text-sm text-brand-800/80">
        Deze artikelen kunnen we niet naar dit adres verzenden.
      </p>
    )}
  </div>
)
