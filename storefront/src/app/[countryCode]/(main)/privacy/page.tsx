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
  title: `Privacybeleid | ${getStoreName()}`,
  description:
    "Welke gegevens Bamboo First verwerkt, waarom, met wie en hoe lang.",
}

// Lists the processors this shop actually uses (Mollie, MyParcel and the
// carriers, Klaviyo, Mailgun, Google, Microsoft, Meta, Railway). Add one here before it
// goes live, and remove it when it goes. Google Analytics, Clarity and the Meta
// Pixel load only after consent in the cookie banner (src/lib/util/consent.ts); a
// new tracker needs a category there and a line here first.
export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacybeleid">
      <PolicySection title="Wie is verantwoordelijk">
        <p>
          Bamboo First is een handelsnaam van {COMPANY.legalName}. Wij zijn
          verantwoordelijk voor de verwerking van je persoonsgegevens via
          bamboofirst.com. Vragen over privacy stel je aan{" "}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </PolicySection>

      <PolicySection title="Welke gegevens we verwerken">
        <ul>
          <li>
            Je naam, adres, e-mailadres en eventueel je telefoonnummer, als je
            iets bestelt.
          </li>
          <li>
            Wat je bestelt of in je winkelwagen legt, en de status van je
            betaling. Je bankgegevens zelf zien wij niet: die verwerkt Mollie.
          </li>
          <li>
            Je e-mailadres en de inhoud van je winkelwagen zodra je je
            e-mailadres in de checkout invult, ook als je de bestelling (nog)
            niet afrondt.
          </li>
          <li>Je accountgegevens, als je een account aanmaakt.</li>
          <li>Wat je ons zelf schrijft, bijvoorbeeld in een e-mail.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Waarvoor we ze gebruiken">
        <ul>
          <li>
            Je bestelling verwerken, betalen, versturen en eventueel
            retourneren. Dat is nodig om de overeenkomst met je uit te voeren.
          </li>
          <li>
            Je een orderbevestiging en verzendberichten sturen, en je vragen
            beantwoorden.
          </li>
          <li>
            Je een herinnering sturen als je een bestelling bent begonnen maar
            niet hebt afgerond, bijvoorbeeld omdat de betaling mislukte. Dat
            doen we op basis van ons gerechtvaardigd belang. Elke herinnering
            heeft een afmeldlink, en je kunt er ook per e-mail bezwaar tegen
            maken.
          </li>
          <li>
            Als je je aanmeldt voor onze nieuwsbrief: je de nieuwsbrief sturen.
            Afmelden kan altijd via de link in elke e-mail.
          </li>
          <li>
            Met je toestemming: meten hoe de site gebruikt wordt en of onze
            advertenties werken, zodat we de webshop en onze advertenties
            kunnen verbeteren. Je toestemming kun je altijd intrekken.
          </li>
          <li>
            Voldoen aan wettelijke verplichtingen, zoals de fiscale
            bewaarplicht.
          </li>
        </ul>
        <p>
          We verkopen je gegevens niet en delen ze niet met anderen voor hun
          eigen marketing.
        </p>
      </PolicySection>

      <PolicySection title="Met wie we gegevens delen">
        <p>
          We werken met deze dienstverleners, die je gegevens alleen voor ons
          verwerken:
        </p>
        <ul>
          <li>Mollie: betalingen.</li>
          <li>MyParcel, PostNL en DHL: het versturen van je bestelling.</li>
          <li>Klaviyo: e-mails zoals herinneringen en de nieuwsbrief.</li>
          <li>Mailgun: orderbevestigingen en andere servicemails.</li>
          <li>
            Google (Google Analytics): bezoekstatistieken, alleen met je
            toestemming.
          </li>
          <li>
            Meta (Meta Pixel): advertenties op Facebook en Instagram meten en
            afstemmen, alleen met je toestemming.
          </li>
          <li>Railway: hosting van de webshop.</li>
        </ul>
        <p>
          Met je toestemming gebruiken we ook Microsoft Clarity. Dat legt vast
          hoe je de site gebruikt: welke pagina&apos;s je bekijkt, waar je
          klikt en hoe je scrolt. Wij zien dat terug als opname van je bezoek
          en als heatmap, en verbeteren daarmee de webshop. Wat je in
          invulvelden typt en je gegevens in de checkout, je account en je
          bestelling zijn in die opnames onleesbaar gemaakt. Microsoft is zelf
          ook verantwoordelijk voor deze gegevens en kan ze voor eigen
          doeleinden gebruiken, waaronder advertenties. Meer daarover staat in
          de privacyverklaring van Microsoft
          (privacy.microsoft.com/privacystatement).
        </p>
        <p>
          Worden gegevens buiten de Europese Unie verwerkt, dan gebeurt dat op
          basis van het EU-VS Data Privacy Framework of de
          standaardcontractbepalingen van de Europese Commissie. Als de wet ons
          verplicht gegevens te verstrekken, bijvoorbeeld aan de
          Belastingdienst, doen we dat.
        </p>
      </PolicySection>

      <PolicySection title="Hoe lang we gegevens bewaren">
        <ul>
          <li>
            Bestel- en factuurgegevens: 7 jaar, vanwege de fiscale bewaarplicht.
          </li>
          <li>
            Gegevens van een bestelling die je niet afrondde: maximaal 12
            maanden.
          </li>
          <li>
            Opnames van bezoeken in Microsoft Clarity: 30 dagen, een deel ervan
            en de heatmaps maximaal 9 maanden.
          </li>
          <li>Je account: tot je het laat verwijderen.</li>
          <li>Je e-mailadres voor de nieuwsbrief: tot je je afmeldt.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Cookies">
        <p>
          Functionele cookies zijn nodig om de webshop te laten werken. Daarvoor
          is geen toestemming nodig:
        </p>
        <ul>
          <li>_medusa_cart_id: onthoudt je winkelwagen.</li>
          <li>_medusa_jwt: houdt je ingelogd in je account.</li>
          <li>_medusa_cache_id: zorgt dat je actuele gegevens ziet.</li>
          <li>bf_consent: onthoudt je cookiekeuze, 6 maanden.</li>
        </ul>
        <p>
          Alleen als je daar in de cookiebanner toestemming voor geeft,
          plaatsen we ook:
        </p>
        <ul>
          <li>
            Statistieken: Google Analytics (_ga, _ga_*), om te zien hoe de site
            gebruikt wordt. Bewaard tot 2 jaar.
          </li>
          <li>
            Statistieken: Microsoft Clarity (_clck, _clsk), om opnames en
            heatmaps van bezoeken te maken. Microsoft kan daarbij ook eigen
            cookies plaatsen (CLID, MUID, ANONCHK, MR, SM). Bewaard tot
            ongeveer 1 jaar.
          </li>
          <li>
            Marketing: Meta Pixel (_fbp, _fbc) en advertentiesignalen van
            Google, om advertenties te meten en beter af te stemmen. Bewaard
            tot 3 maanden.
          </li>
        </ul>
        <p>
          Je kunt je keuze altijd wijzigen of intrekken via
          &quot;Cookie-instellingen&quot; onderaan elke pagina. Trek je je
          toestemming in, dan verwijderen we de cookies die op bamboofirst.com staan.
          Cookies van Microsoft zelf verwijder je in je browser.
        </p>
      </PolicySection>

      <PolicySection title="Beveiliging">
        <p>
          We beveiligen je gegevens met passende technische en organisatorische
          maatregelen. De webshop werkt via een versleutelde verbinding (https).
        </p>
      </PolicySection>

      <PolicySection title="Jouw rechten">
        <p>
          Je mag je gegevens inzien, laten corrigeren of verwijderen, de
          verwerking laten beperken en je gegevens laten overdragen. Je kunt ook
          bezwaar maken tegen een verwerking, zoals de herinneringsmails. Stuur
          je verzoek naar{" "}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>; we reageren
          binnen een maand. Om misbruik te voorkomen kunnen we vragen wie je
          bent.
        </p>
        <p>
          Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een
          klacht indienen bij de Autoriteit Persoonsgegevens.
        </p>
      </PolicySection>

      <PolicySection title="Wijzigingen">
        <p>
          We kunnen dit privacybeleid aanpassen. De actuele versie staat altijd
          op deze pagina. Versie: 2 januari 2027.
        </p>
      </PolicySection>

      <PolicySection title="Contact">
        <CompanyDetails />
      </PolicySection>
    </PolicyPage>
  )
}
