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
 * GA4, Microsoft Clarity and the Meta Pixel, each loaded only after the visitor
 * consented to its category in the cookie banner. Before that nothing is
 * requested from Google, Microsoft or Meta and no cookie is set ("basic"
 * Consent Mode). Withdrawing consent
 * deletes their cookies and reloads the page, since a loaded script cannot be
 * unloaded.
 *
 * Clarity records visits (mouse, scrolling, clicks) for replays and heatmaps.
 * It never shows what is typed, and the pages that print a customer's details
 * (checkout, account, order) carry data-clarity-mask so their text is hidden
 * too. Give any new page with customer details that attribute.
 *
 * The IDs are NEXT_PUBLIC_GA4_ID (G-XXXXXXXXXX), NEXT_PUBLIC_CLARITY_ID and
 * NEXT_PUBLIC_META_PIXEL_ID, set on the Storefront service. Next inlines
 * NEXT_PUBLIC_ variables at build, so a change takes effect with the redeploy
 * Railway starts after it. Without any ID this renders nothing and the banner
 * stays hidden.
 */

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID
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
        // Ends the recording first, or Clarity writes its cookies back while
        // the page unloads.
        if (!next.analytics) window.clarity?.("consent", false)
        clearTrackingCookies(next)
        window.location.reload()
        return
      }
      // Google's ad signals follow the marketing choice when GA4 already runs.
      window.gtag?.("consent", "update", googleConsent(next))
      window.clarity?.("consentv2", clarityConsent(next))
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
  // Not on the password reset page: Clarity stores the address of each page,
  // and that one carries the reset token.
  const loadClarity =
    !!CLARITY_ID && !!consent?.analytics && !pathname.includes("/reset-password")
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
      {loadClarity && (
        // Never id="clarity": the browser then has window.clarity point at this
        // script tag, and Clarity's own code takes that for its function.
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");
clarity('consentv2',${JSON.stringify(clarityConsent(consent!))});`}
        </Script>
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

const clarityConsent = (consent: Consent) => ({
  ad_Storage: consent.marketing ? "granted" : "denied",
  analytics_Storage: consent.analytics ? "granted" : "denied",
})
