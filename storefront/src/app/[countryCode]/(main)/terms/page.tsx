import { Metadata } from "next"

import { getStoreName } from "@lib/util/env"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  COMPANY,
  CompanyDetails,
  PolicyPage,
  PolicySection,
} from "@modules/policies/templates"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Algemene voorwaarden | ${getStoreName()}`,
  description: "De algemene voorwaarden van Bamboo First.",
}

// Based on the terms of Vybe Drums, a sister shop, rewritten for consumers:
// a clause that excludes a consumer's legal rights is void anyway, so the
// terms state those rights instead. Version date in the last section.
export default function TermsPage() {
  return (
    <PolicyPage title="Algemene voorwaarden">
      <PolicySection title="1. Wie wij zijn">
        <p>
          Bamboo First is een handelsnaam van {COMPANY.legalName}, gevestigd in{" "}
          {COMPANY.city}, ingeschreven bij de Kamer van Koophandel onder nummer{" "}
          {COMPANY.kvk}. In deze voorwaarden noemen we ons &quot;Bamboo
          First&quot;, &quot;wij&quot; of &quot;ons&quot;. Onze volledige
          gegevens staan onderaan deze pagina.
        </p>
      </PolicySection>

      <PolicySection title="2. Toepasselijkheid">
        <p>
          Deze voorwaarden gelden voor elk aanbod van Bamboo First en voor elke
          overeenkomst die je met ons sluit via bamboofirst.com. Je kunt ze voor
          je bestelling lezen, opslaan en printen.
        </p>
      </PolicySection>

      <PolicySection title="3. Aanbod en bestelling">
        <p>
          We beschrijven onze producten zo nauwkeurig mogelijk. Kleine
          verschillen in kleur door de instellingen van je scherm zijn mogelijk.
          Kennelijke fouten of vergissingen in het aanbod binden ons niet.
        </p>
        <p>
          De overeenkomst komt tot stand zodra je je bestelling hebt betaald. Je
          ontvangt daarvan een bevestiging per e-mail. Blijkt een product na je
          bestelling toch niet leverbaar, dan laten we je dat zo snel mogelijk
          weten en betalen we je binnen 14 dagen terug wat je voor dat product
          hebt betaald.
        </p>
      </PolicySection>

      <PolicySection title="4. Prijzen en betaling">
        <p>
          Alle prijzen zijn in euro&apos;s en inclusief 21% btw. Verzendkosten
          staan apart vermeld en zie je in de checkout voordat je betaalt. Je
          betaalt vooraf via onze betaalprovider Mollie.
        </p>
      </PolicySection>

      <PolicySection title="5. Levering">
        <p>
          We leveren in Nederland en België, op het adres dat je bij je
          bestelling opgeeft. Levertijden en verzendkosten staan op de pagina{" "}
          <LocalizedClientLink href="/shipping">Verzending</LocalizedClientLink>
          . Uiterlijk leveren we binnen 30 dagen; lukt dat niet, dan mag je de
          bestelling kosteloos annuleren. Het risico van beschadiging of verlies
          gaat op je over op het moment dat je het pakket ontvangt.
        </p>
      </PolicySection>

      <PolicySection title="6. Herroepingsrecht">
        <p>
          Je hebt 14 dagen bedenktijd na ontvangst van je bestelling en kunt
          zonder opgave van reden van de koop afzien. Je meldt dat per e-mail
          aan {COMPANY.email} of met het modelformulier, en stuurt de producten
          daarna binnen 14 dagen terug. De kosten van het terugsturen zijn voor
          jouw rekening.
        </p>
        <p>
          Je mag een product bekijken en passen zoals in een winkel. Stuur het
          ongedragen, ongewassen en in nieuwstaat terug. Heb je het meer
          gebruikt dan daarvoor nodig was, dan ben je aansprakelijk voor de
          waardevermindering.
        </p>
        <p>
          We betalen het aankoopbedrag en de standaardverzendkosten binnen 14
          dagen na je melding terug, via dezelfde betaalmethode. We mogen
          wachten tot we de producten terug hebben of je hebt aangetoond dat je
          ze hebt teruggestuurd. Alle stappen en het modelformulier staan op de
          pagina{" "}
          <LocalizedClientLink href="/returns">Retourneren</LocalizedClientLink>
          .
        </p>
      </PolicySection>

      <PolicySection title="7. Garantie en klachten">
        <p>
          Onze shirts moeten voldoen aan wat je op grond van de overeenkomst mag
          verwachten. Daarop heb je je wettelijke rechten; deze voorwaarden
          beperken die niet. Normale slijtage door gebruik en schade door wassen
          of drogen tegen het waslabel in vallen daar niet onder.
        </p>
        <p>
          Is er iets mis met je bestelling, mail ons dan zo snel mogelijk nadat
          je het gebrek hebt ontdekt, met je ordernummer en zo mogelijk een
          foto. Binnen twee maanden na ontdekking is in elk geval op tijd. We
          reageren binnen 14 dagen en zoeken samen naar een oplossing, zoals een
          vervangend shirt of terugbetaling.
        </p>
      </PolicySection>

      <PolicySection title="8. Persoonsgegevens">
        <p>
          Hoe we met je gegevens omgaan, lees je in ons{" "}
          <LocalizedClientLink href="/privacy">
            privacybeleid
          </LocalizedClientLink>
          .
        </p>
      </PolicySection>

      <PolicySection title="9. Toepasselijk recht">
        <p>
          Op deze voorwaarden en alle overeenkomsten met ons is Nederlands recht
          van toepassing. Woon je in België, dan behoud je de bescherming die
          het Belgische consumentenrecht je biedt. Een geschil leggen we voor
          aan de bevoegde rechter.
        </p>
      </PolicySection>

      <PolicySection title="10. Slotbepalingen">
        <p>
          Is een bepaling uit deze voorwaarden ongeldig, dan blijven de andere
          bepalingen gewoon gelden. Bij een verschil tussen de Nederlandse tekst
          en een vertaling gaat de Nederlandse tekst voor. We kunnen deze
          voorwaarden aanpassen; voor je bestelling gelden de voorwaarden die op
          dat moment op deze pagina stonden.
        </p>
        <p>Versie: 7 december 2026.</p>
      </PolicySection>

      <PolicySection title="Contact">
        <CompanyDetails />
      </PolicySection>
    </PolicyPage>
  )
}
