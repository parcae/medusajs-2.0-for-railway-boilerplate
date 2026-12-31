import { Metadata } from "next"

import { getStoreName } from "@lib/util/env"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { FREE_SHIPPING_FROM, SHIPPING_TO, money } from "@lib/util/packs"
import { paymentMethodsText } from "@lib/util/payment-methods"
import {
  COMPANY,
  CompanyDetails,
  PolicyPage,
  PolicySection,
} from "@modules/policies/templates"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Verzending | ${getStoreName()}`,
  description:
    "Verzendkosten en levertijden voor Nederland en België. Gratis verzending vanaf € 50.",
}

// Amounts come from lib/util/packs.ts, which mirrors the shipping options in
// the admin, so this page cannot drift from the checkout. The dispatch and
// delivery times are the shop's own promise; change them here.
export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  return (
    <PolicyPage title="Verzending">
      <PolicySection title="Waar we naartoe verzenden">
        <p>We verzenden naar adressen in Nederland en België.</p>
      </PolicySection>

      <PolicySection title="Verzendkosten">
        <ul>
          {Object.values(SHIPPING_TO).map((country) => (
            <li key={country.name}>
              {country.name}: {money(country.price)}
            </li>
          ))}
          <li>
            Gratis verzending vanaf {money(FREE_SHIPPING_FROM)}, in beide landen
          </li>
        </ul>
        <p>
          Je ziet de verzendkosten voor jouw adres in de checkout, voordat je
          betaalt. Alle prijzen zijn inclusief 21% btw.
        </p>
      </PolicySection>

      {/* The 1 working day is also HANDLING_DAYS (lib/util/packs.ts), which the
          product JSON-LD reads. Change them together. */}
      <PolicySection title="Wanneer je je bestelling krijgt">
        <p>
          Bestellingen die op voorraad zijn, versturen we binnen 1 werkdag
          vanuit &apos;s-Hertogenbosch. Je krijgt een e-mail met een track &amp;
          trace-code zodra je pakket onderweg is.
        </p>
        <ul>
          {Object.values(SHIPPING_TO).map((country) => (
            <li key={country.name}>
              {country.name}: meestal {country.deliveryDays[0]} tot{" "}
              {country.deliveryDays[1]} werkdagen na je bestelling
            </li>
          ))}
        </ul>
        <p>
          We verzenden met PostNL of DHL. Een of twee shirts passen door de
          brievenbus; een grotere bestelling komt als pakket.
        </p>
      </PolicySection>

      <PolicySection title="Betalen">
        <p>
          Je betaalt veilig via Mollie, onder andere met{" "}
          {paymentMethodsText(countryCode)}. De betaalmethoden voor jouw land
          zie je in de checkout.
        </p>
      </PolicySection>

      <PolicySection title="Retourneren">
        <p>
          Je hebt 14 dagen bedenktijd na ontvangst. Hoe dat werkt lees je op de
          pagina{" "}
          <LocalizedClientLink href="/returns">Retourneren</LocalizedClientLink>
          .
        </p>
      </PolicySection>

      <PolicySection title="Vragen over je bestelling?">
        <p>
          Mail ons op <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <CompanyDetails />
      </PolicySection>
    </PolicyPage>
  )
}
