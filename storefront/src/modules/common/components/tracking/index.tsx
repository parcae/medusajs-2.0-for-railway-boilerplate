"use client"

import Script from "next/script"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import {
  clearTrackingCookies,
  Consent,
  CONSENT_EVENT,
  readConsent,
} from "@lib/util/consent"

/**
 * GA4 and the Meta Pixel, each loaded only after the visitor consented to its
 * category in the cookie banner. Before that nothing is requested from Google
 * or Meta and no cookie is set ("basic" Consent Mode). Withdrawing consent
 * deletes their cookies and reloads the page, since a loaded script cannot be
 * unloaded.
 *
 * The IDs are NEXT_PUBLIC_GA4_ID (G-XXXXXXXXXX) and NEXT_PUBLIC_META_PIXEL_ID,
 * set on the Storefront service. Next inlines NEXT_PUBLIC_ variables at build,
 * so a change takes effect with the redeploy Railway starts after it. Without
 * either ID this renders nothing and the banner stays hidden.
 */

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

export default function Tracking() {
  const [consent, setConsent] = useState<Consent | null>(null)
  const previous = useRef<Consent | null>(null)

  useEffect(() => {
    const initial = readConsent()
    previous.current = initial
    setConsent(initial)

    const onChange = (event: Event) => {
      const next = (event as CustomEvent<Consent>).detail
      const before = previous.current
      previous.current = next
      const withdrawn =
        (before?.analytics && !next.analytics) ||
        (before?.marketing && !next.marketing)
      if (withdrawn) {
        clearTrackingCookies(next)
        window.location.reload()
        return
      }
      // Google's ad signals follow the marketing choice when GA4 already runs.
      window.gtag?.("consent", "update", googleConsent(next))
      setConsent(next)
    }
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [])

  // GA4's enhanced measurement counts client-side navigations by itself. The
  // Pixel does not, so each new path is a PageView; the first one is sent by
  // the base code below.
  const pathname = usePathname()
  const firstPath = useRef(true)
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false
      return
    }
    window.fbq?.("track", "PageView")
  }, [pathname])

  const loadGa = !!GA4_ID && !!consent?.analytics
  const loadPixel = !!PIXEL_ID && !!consent?.marketing

  return (
    <>
      {loadGa && (
        <>
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',${JSON.stringify(googleConsent(consent!))});
gtag('js',new Date());
gtag('config','${GA4_ID}');`}
          </Script>
          <Script
            id="ga4-src"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
          />
        </>
      )}
      {loadPixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${PIXEL_ID}');
fbq('track','PageView');`}
        </Script>
      )}
    </>
  )
}

const googleConsent = (consent: Consent) => {
  const ads = consent.marketing ? "granted" : "denied"
  return {
    analytics_storage: consent.analytics ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  }
}
