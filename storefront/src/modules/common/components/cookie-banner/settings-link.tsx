"use client"

import { openConsentSettings, trackersConfigured } from "@lib/util/consent"

/** "Cookie-instellingen" in the footer: reopens the banner to change the choice. */
export default function CookieSettingsLink({ className }: { className?: string }) {
  if (!trackersConfigured()) return null
  return (
    <button type="button" onClick={openConsentSettings} className={className}>
      Cookie-instellingen
    </button>
  )
}
