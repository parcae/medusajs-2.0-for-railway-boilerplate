import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Inter, Montserrat } from "next/font/google"
import "styles/globals.css"
import CookieBanner from "@modules/common/components/cookie-banner"
import Tracking from "@modules/common/components/tracking"

// Montserrat echoes the "FIRST" in the logo and carries headings; Inter is the
// body text. Both are self-hosted by next/font at build time.
const display = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
})
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  // Proves to Google Merchant Center and Search Console that this site is
  // yours, with the code they give for the "HTML tag" method. That method
  // works on a Railway subdomain, where you cannot add a DNS record. Read
  // at build time, which Railway runs again when the variable changes.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="nl"
      data-mode="light"
      className={`${display.variable} ${sans.variable}`}
    >
      <head>
        {/* The UCP profile, for AI agents. See src/app/.well-known/ucp. */}
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="bg-cream text-brand-900 font-sans antialiased">
        <main className="relative">{props.children}</main>
        {/* GA4 and the Meta Pixel, only after consent. Both render nothing
            until NEXT_PUBLIC_GA4_ID or NEXT_PUBLIC_META_PIXEL_ID is set. */}
        <Tracking />
        <CookieBanner />
      </body>
    </html>
  )
}
