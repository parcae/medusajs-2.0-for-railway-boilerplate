"use client"

import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

import {
  Consent,
  CONSENT_OPEN_EVENT,
  readConsent,
  trackersConfigured,
  writeConsent,
} from "@lib/util/consent"

/**
 * The cookie banner. It appears only when a tracker is configured (see
 * src/modules/common/components/tracking) and the visitor has not chosen yet,
 * and again from "Cookie-instellingen" in the footer.
 *
 * Refusing is one click, next to and as visible as accepting, and nothing is
 * pre-ticked in the settings: what the Autoriteit Persoonsgegevens checks for.
 * Shown after mount only, because the choice lives in a cookie the static
 * pages cannot know about at build.
 *
 * On a phone it is kept short and sits above the add to cart bar (globals.css).
 * It used to cover more than half the screen, price and button included, which
 * was the first thing every visitor from an ad saw.
 *
 * On a larger screen it may stand out instead: wider, with a light shade over
 * the page that does not block it.
 *
 * "Alleen noodzakelijk" is outlined, at Martijn's request (2026-12-28), so that
 * it stands out less than accepting. It keeps the same size, place and colour
 * of text and border. The AP says a refuse button must not be less prominent
 * than the accept button, so this is a known risk, not an oversight.
 */
export default function CookieBanner() {
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [choice, setChoice] = useState<Consent>({
    analytics: false,
    marketing: false,
  })
  const params = useParams()
  const country = typeof params?.countryCode === "string" ? params.countryCode : "nl"

  useEffect(() => {
    if (!trackersConfigured()) return
    if (!readConsent()) setOpen(true)
    const reopen = () => {
      setChoice(readConsent() ?? { analytics: false, marketing: false })
      setDetails(true)
      setOpen(true)
    }
    window.addEventListener(CONSENT_OPEN_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen)
  }, [])

  if (!open) return null

  const save = (consent: Consent) => {
    writeConsent(consent)
    setOpen(false)
    setDetails(false)
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-2 small:p-6 pointer-events-none"
      data-testid="cookie-banner"
    >
      <div
        aria-hidden="true"
        className="hidden small:block fixed inset-0 -z-10 bg-brand-900/20"
      />
      <div className="pointer-events-auto mx-auto max-w-2xl small:max-w-3xl rounded-xl border border-brand-100 small:border-2 small:border-brand-700 bg-white p-3 small:p-7 shadow-lg small:shadow-2xl text-brand-900">
        <h2 id="cookie-banner-title" className="sr-only small:not-sr-only font-display small:text-xl small:font-semibold">
          Mag BambooFirst cookies gebruiken?
        </h2>
        <p className="text-[13px] leading-snug small:mt-3 small:text-base small:leading-relaxed text-brand-900/80">
          We gebruiken cookies om je ervaring te verbeteren, het verkeer te
          analyseren en advertenties af te stemmen. Sommige zijn noodzakelijk,
          andere helpen ons begrijpen hoe je de site gebruikt. Je kunt je
          voorkeuren altijd aanpassen.{" "}
          <a href={`/${country}/privacy`} className="underline underline-offset-2 text-brand-700">
            Privacybeleid
          </a>
          {!details && (
            <>
              {" · "}
              <button
                type="button"
                onClick={() => setDetails(true)}
                className="underline underline-offset-2 text-brand-700"
                data-testid="cookie-settings"
              >
                Instellingen
              </button>
            </>
          )}
        </p>

        {details && (
          <div className="mt-4 flex flex-col gap-y-3 text-sm">
            <Toggle
              label="Functioneel"
              description="Winkelwagen, inloggen en je cookiekeuze. Altijd aan."
              checked
              disabled
            />
            <Toggle
              label="Statistieken"
              description="Google Analytics en Microsoft Clarity: welke pagina's bezocht worden en hoe bezoekers klikken en scrollen, ook als opname, zodat we de site kunnen verbeteren."
              checked={choice.analytics}
              onChange={(analytics) => setChoice((c) => ({ ...c, analytics }))}
            />
            <Toggle
              label="Marketing"
              description="Meta Pixel en Google-advertentiesignalen: advertenties die beter bij je passen en meten wat ze opleveren."
              checked={choice.marketing}
              onChange={(marketing) => setChoice((c) => ({ ...c, marketing }))}
            />
          </div>
        )}

        <div className="mt-2.5 small:mt-4 flex flex-col-reverse gap-2 small:flex-row small:items-center">
          {details && (
            <button
              type="button"
              onClick={() => save(choice)}
              className="rounded-md border border-brand-700 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
              data-testid="cookie-save"
            >
              Keuze opslaan
            </button>
          )}
          <div className="flex gap-2 small:ml-auto">
            <button
              type="button"
              onClick={() => save({ analytics: false, marketing: false })}
              className="flex-1 whitespace-nowrap rounded-md border-2 border-brand-700 bg-white px-2 small:px-4 py-2 text-[13px] small:text-sm font-semibold text-brand-700 hover:bg-brand-50"
              data-testid="cookie-reject"
            >
              Alleen noodzakelijk
            </button>
            <button
              type="button"
              onClick={() => save({ analytics: true, marketing: true })}
              className="flex-1 whitespace-nowrap rounded-md bg-brand-700 px-2 small:px-4 py-2.5 text-[13px] small:text-sm font-semibold text-white hover:bg-brand-800"
              data-testid="cookie-accept"
            >
              Alles accepteren
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const Toggle = ({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (value: boolean) => void
}) => (
  <label className={`flex items-start gap-x-3 ${disabled ? "opacity-70" : "cursor-pointer"}`}>
    <input
      type="checkbox"
      className="mt-1 h-4 w-4 accent-brand-700"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.checked)}
    />
    <span>
      <span className="font-semibold">{label}</span>
      <span className="block text-brand-900/70">{description}</span>
    </span>
  </label>
)
