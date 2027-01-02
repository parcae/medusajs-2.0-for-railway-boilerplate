/**
 * The visitor's cookie choice, kept in one first-party cookie so the banner
 * does not come back on every page and the server could read it if it ever
 * needs to.
 *
 * Two categories on top of the functional cookies, which need no consent:
 * - analytics: Google Analytics 4 and Microsoft Clarity.
 * - marketing: the Meta Pixel, and Google's ad signals in Consent Mode.
 *
 * Nothing in either category loads before the visitor says yes (see
 * src/modules/common/components/tracking). The Autoriteit Persoonsgegevens
 * asks for that, and for refusing to be as easy as accepting, which is why
 * the banner shows both buttons side by side.
 *
 * VERSION goes up when a category or a tracker is added, so every visitor is
 * asked again instead of a new tracker riding on an old yes. 2: Clarity, which
 * records visits (January 2027).
 */

export type Consent = { analytics: boolean; marketing: boolean }

export const CONSENT_COOKIE = "bf_consent"
const VERSION = 2
// Six months, then the visitor is asked again.
const MAX_AGE = 60 * 60 * 24 * 182

/** Fired on window when the choice changes. */
export const CONSENT_EVENT = "bf:consent"
/** Fired on window to reopen the banner, from the footer link. */
export const CONSENT_OPEN_EVENT = "bf:consent-open"

export const trackersConfigured = () =>
  !!(
    process.env.NEXT_PUBLIC_GA4_ID ||
    process.env.NEXT_PUBLIC_CLARITY_ID ||
    process.env.NEXT_PUBLIC_META_PIXEL_ID
  )

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null
  return parseConsent(
    document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
      ?.slice(CONSENT_COOKIE.length + 1)
  )
}

/** The cookie's value as the browser or the server (lib/data/meta.ts) has it. */
export function parseConsent(raw?: string | null): Consent | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    if (parsed?.v !== VERSION) return null
    return { analytics: !!parsed.a, marketing: !!parsed.m }
  } catch {
    return null
  }
}

export function writeConsent(consent: Consent) {
  const value = encodeURIComponent(
    JSON.stringify({
      v: VERSION,
      a: consent.analytics ? 1 : 0,
      m: consent.marketing ? 1 : 0,
      t: new Date().toISOString().slice(0, 10),
    })
  )
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: consent }))
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

/**
 * Removes the cookies GA4, Clarity and the Meta Pixel set, after the visitor withdraws
 * consent. They sit on the site's own domain, so the storefront can delete
 * them; the scripts themselves are gone after the reload that follows.
 */
export function clearTrackingCookies(consent: Consent) {
  const host = location.hostname
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`]
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0]
    const isAnalytics =
      name === "_ga" ||
      name.startsWith("_ga_") ||
      name === "_clck" ||
      name === "_clsk"
    const isMarketing = name === "_fbp" || name === "_fbc" || name === "_gcl_au"
    if ((isAnalytics && !consent.analytics) || (isMarketing && !consent.marketing)) {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`
      }
    }
  }
}
