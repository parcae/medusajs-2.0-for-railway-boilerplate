import { Metadata } from "next"

import { getStoreName } from "@lib/util/env"
import {
  COMPANY,
  CompanyDetails,
  PolicyPage,
  PolicySection,
} from "@modules/policies/templates"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Retourneren | ${getStoreName()}`,
  description:
    "14 dagen bedenktijd: zo retourneer je een Bamboo First T-shirt en zo krijg je je geld terug.",
}

// The 14 days, who pays the return and the refund term are also stated in the
// FAQ, the product tabs and the terms (/terms, article 6). Change them together.
export default function ReturnsPage() {
  return (
    <PolicyPage title="Retourneren">
      <PolicySection title="14 dagen bedenktijd">
        <p>
          Niet tevreden? Je mag je bestelling binnen 14 dagen na ontvangst
          zonder opgave van reden retourneren. Bestel je meerdere shirts die
          apart worden geleverd, dan gaan de 14 dagen in op de dag dat je het
          laatste shirt ontvangt.
        </p>
      </PolicySection>

      <PolicySection title="Zo meld je een retour">
        <p>
          Laat ons binnen de bedenktijd weten dat je wilt retourneren. Stuur een
          e-mail naar <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>{" "}
          met je ordernummer en welke shirts je terugstuurt. Je mag ook het
          modelformulier hieronder gebruiken, maar dat hoeft niet.
        </p>
        <p>
          Stuur de shirts daarna binnen 14 dagen terug naar het adres onderaan
          deze pagina. De kosten van de retourzending zijn voor jouw rekening.
          Bewaar het verzendbewijs tot je je geld terug hebt.
        </p>
      </PolicySection>

      <PolicySection title="In welke staat">
        <p>
          Je mag een shirt bekijken en passen zoals je dat in een winkel zou
          doen. Stuur het terug zoals je het kreeg: ongedragen, ongewassen en in
          nieuwstaat, zonder geur, vlekken of beschadigingen.
        </p>
        <p>
          Is een shirt meer gebruikt dan nodig was om het te passen,
          bijvoorbeeld gedragen of gewassen, dan kunnen we de waardevermindering
          in mindering brengen op het bedrag dat we terugbetalen.
        </p>
      </PolicySection>

      <PolicySection title="Terugbetaling">
        <p>
          We betalen je binnen 14 dagen nadat je de retour hebt gemeld terug,
          inclusief de verzendkosten die je bij je bestelling betaalde (de
          standaardverzending). We mogen wachten met terugbetalen tot we de
          shirts terug hebben, of tot je hebt aangetoond dat je ze hebt
          teruggestuurd.
        </p>
        <p>
          We betalen terug via dezelfde betaalmethode als waarmee je betaalde,
          tenzij we samen iets anders afspreken. Dat kost je niets extra.
        </p>
      </PolicySection>

      <PolicySection title="Verkeerd of beschadigd ontvangen?">
        <p>
          Heb je een verkeerd shirt ontvangen of is er iets mis mee, mail ons
          dan met je ordernummer en een foto. We lossen het op en betalen dan
          zelf de verzendkosten.
        </p>
      </PolicySection>

      <PolicySection title="Modelformulier voor herroeping">
        <p>
          Vul dit formulier alleen in als je de overeenkomst wilt herroepen, en
          stuur het per e-mail of per post naar ons.
        </p>
        <div className="rounded-lg border border-ui-border-base p-4 flex flex-col gap-y-2">
          <p>
            Aan: {COMPANY.tradeName} ({COMPANY.legalName}), {COMPANY.street},{" "}
            {COMPANY.postcode} {COMPANY.city}, {COMPANY.email}
          </p>
          <p>
            Ik deel u hierbij mee dat ik onze overeenkomst betreffende de
            verkoop van de volgende producten herroep:
          </p>
          <ul>
            <li>Besteld op / ontvangen op:</li>
            <li>Ordernummer:</li>
            <li>Naam:</li>
            <li>Adres:</li>
            <li>IBAN (alleen als je dat wilt):</li>
            <li>Handtekening (alleen bij een papieren formulier):</li>
            <li>Datum:</li>
          </ul>
        </div>
      </PolicySection>

      <PolicySection title="Retouradres en contact">
        <CompanyDetails />
      </PolicySection>
    </PolicyPage>
  )
}
