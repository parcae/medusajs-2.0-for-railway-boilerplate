import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getStoreName } from "@lib/util/env"
import CookieSettingsLink from "@modules/common/components/cookie-banner/settings-link"

// The UCP checkout links an AI agent to the same four policy pages, see
// src/modules/policies. Keep their paths.
const SERVICE_LINKS = [
  { href: "/shipping", label: "Verzending" },
  { href: "/returns", label: "Retourneren" },
  { href: "/terms", label: "Algemene voorwaarden" },
  { href: "/privacy", label: "Privacybeleid" },
]

const SHOP_LINKS = [
  { href: "/store", label: "Alle T-shirts" },
  { href: "/#waarom-bamboe", label: "Waarom bamboe" },
  { href: "/over-ons", label: "Over ons" },
  { href: "/herkomst", label: "Herkomst & materiaal" },
  { href: "/#veelgestelde-vragen", label: "Veelgestelde vragen" },
  { href: "/account", label: "Mijn account" },
]

// Company details a Dutch webshop must show. Edit here when they change.
const COMPANY = {
  email: "hallo@bamboofirst.com",
  kvk: "55861520",
  vat: "NL851888082B01",
  // A webshop must show a geographic address (art. 6:230m BW), and under the
  // GPSR shoppers must find the seller's postal address before they buy.
  address: ["Graaf van Solmsweg 99E-31", "5221 BM 's-Hertogenbosch"],
}

export default async function Footer() {
  return (
    <footer className="w-full bg-brand-900 text-white/80">
      <div className="content-container grid grid-cols-1 small:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-16">
        <div className="flex flex-col gap-y-4 max-w-xs">
          <LocalizedClientLink href="/" aria-label={`${getStoreName()} home`}>
            <span className="inline-flex rounded-lg bg-cream px-3 py-2">
              <Image
                src="/logo-bamboo-first.png"
                alt={getStoreName()}
                width={139}
                height={56}
                className="h-14 w-auto"
              />
            </span>
          </LocalizedClientLink>
          <p className="text-sm leading-relaxed">
            T-shirts van bamboe-viscose voor heren. Zachter dan katoen, warm in
            de winter, koel in de zomer. Stof gecertificeerd volgens OEKO-TEX®
            STANDARD 100.
          </p>
        </div>

        <FooterColumn title="Shop" links={SHOP_LINKS} />
        <FooterColumn title="Klantenservice" links={SERVICE_LINKS} />

        <div className="flex flex-col gap-y-3 text-sm">
          <span className="font-display text-sm font-semibold uppercase tracking-wide text-white">
            Contact
          </span>
          <address className="not-italic flex flex-col">
            <span>{getStoreName()}</span>
            {COMPANY.address.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a
            href={`mailto:${COMPANY.email}`}
            className="hover:text-brand-300 underline-offset-4 hover:underline"
          >
            {COMPANY.email}
          </a>
          <span>KvK {COMPANY.kvk}</span>
          <span>Btw {COMPANY.vat}</span>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="content-container flex flex-col small:flex-row gap-y-3 items-center justify-between py-6 text-xs text-white/60">
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>
              © {new Date().getFullYear()} {getStoreName()}. Alle rechten
              voorbehouden.
            </span>
            <CookieSettingsLink className="underline-offset-4 hover:underline hover:text-white" />
          </span>
          <span className="flex items-center gap-x-2">
            Veilig betalen met
            <span className="rounded bg-white/10 px-2 py-0.5 text-white/80">
              iDEAL
            </span>
            <span className="rounded bg-white/10 px-2 py-0.5 text-white/80">
              Bancontact
            </span>
          </span>
        </div>
      </div>
    </footer>
  )
}

const FooterColumn = ({
  title,
  links,
}: {
  title: string
  links: { href: string; label: string }[]
}) => (
  <div className="flex flex-col gap-y-3 text-sm">
    <span className="font-display text-sm font-semibold uppercase tracking-wide text-white">
      {title}
    </span>
    <ul className="flex flex-col gap-y-2">
      {links.map((link) => (
        <li key={link.href}>
          <LocalizedClientLink
            href={link.href}
            className="hover:text-brand-300 underline-offset-4 hover:underline"
          >
            {link.label}
          </LocalizedClientLink>
        </li>
      ))}
    </ul>
  </div>
)
