"use client"

import { clx } from "@medusajs/ui"
import { useEffect, useRef, useState } from "react"

export type Address = {
  first_name: string
  last_name: string
  country_code: string
  postal_code: string
  house_number: string
  addition: string
  street: string
  city: string
  phone: string
}

export const emptyAddress = (country_code: string): Address => ({
  first_name: "",
  last_name: "",
  country_code,
  postal_code: "",
  house_number: "",
  addition: "",
  street: "",
  city: "",
  phone: "",
})

export type Errors = Partial<Record<keyof Address | "email", string>>

const NL_POSTCODE = /^\d{4}\s?[A-Za-z]{2}$/

/** Checks an address and returns a message per field that is not right yet. */
export const validateAddress = (a: Address): Errors => {
  const errors: Errors = {}
  if (!a.first_name.trim()) errors.first_name = "Vul je voornaam in"
  if (!a.last_name.trim()) errors.last_name = "Vul je achternaam in"
  if (a.country_code === "nl" && !NL_POSTCODE.test(a.postal_code.trim())) {
    errors.postal_code = "Vul een geldige postcode in, bijvoorbeeld 1234 AB"
  } else if (a.country_code === "be" && !/^\d{4}$/.test(a.postal_code.trim())) {
    errors.postal_code = "Vul een geldige postcode in, bijvoorbeeld 2000"
  } else if (!a.postal_code.trim()) {
    errors.postal_code = "Vul je postcode in"
  }
  if (!a.house_number.trim()) errors.house_number = "Vul je huisnummer in"
  if (!a.street.trim()) errors.street = "Vul je straat in"
  if (!a.city.trim()) errors.city = "Vul je woonplaats in"
  return errors
}

/**
 * An input whose label sits in the box like a placeholder and moves up small
 * once the shopper types or focuses, as in Shopify's checkout. The input's
 * placeholder is a single space so :placeholder-shown tells an empty field
 * from a filled one, autofill included.
 */
export const Field = ({
  label,
  error,
  className,
  aside,
  placeholder: _placeholder,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  // Something small at the right end of the box.
  aside?: React.ReactNode
}) => (
  <div className={clx("flex flex-col gap-y-1 min-w-0", className)}>
    <div className="relative">
      {/* text-base: anything smaller makes iOS zoom in on focus. */}
      <input
        {...input}
        id={input.name}
        placeholder=" "
        aria-invalid={!!error}
        className={clx(
          "peer h-[52px] w-full rounded-lg border bg-white px-3.5 pt-5 pb-1 text-base text-grey-90 outline-none transition-colors focus:border-brand-700 focus:ring-1 focus:ring-brand-700",
          error ? "border-red-600" : "border-grey-30",
          aside ? "pr-28" : undefined
        )}
      />
      <label
        htmlFor={input.name}
        className="pointer-events-none absolute left-3.5 right-3.5 truncate text-grey-50 transition-all top-1/2 -translate-y-1/2 text-base peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs"
      >
        {label}
      </label>
      {aside && (
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
          {aside}
        </span>
      )}
    </div>
    {error && <span className="text-sm text-red-700">{error}</span>}
  </div>
)

const countryName = new Intl.DisplayNames(["nl"], { type: "region" })

/**
 * One address, in the order people in that country know it. In the
 * Netherlands postcode and house number come first and fill in the street and
 * town by themselves (app/api/address-lookup). Belgium has no free lookup, so
 * there the street comes first and everything is typed.
 */
export default function AddressFields({
  value,
  onChange,
  errors,
  countries,
  prefix,
  showPhone,
}: {
  value: Address
  onChange: (next: Address) => void
  errors: Errors
  countries: string[]
  prefix: string
  showPhone?: boolean
}) {
  const set =
    (key: keyof Address) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange({ ...value, [key]: e.target.value })

  const [lookup, setLookup] = useState<"idle" | "busy" | "found" | "missing">(
    "idle"
  )
  const latest = useRef(value)
  latest.current = value

  const isNl = value.country_code === "nl"
  const postcode = value.postal_code.replace(/\s+/g, "").toUpperCase()
  const number = value.house_number.trim()

  useEffect(() => {
    if (!isNl || !NL_POSTCODE.test(postcode) || !/^\d{1,5}$/.test(number)) {
      setLookup("idle")
      return
    }
    setLookup("busy")
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetch(`/api/address-lookup?postcode=${postcode}&number=${number}`, {
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((found) => {
          if (found?.street && found?.city) {
            onChange({
              ...latest.current,
              street: found.street,
              city: found.city,
            })
            setLookup("found")
          } else {
            setLookup("missing")
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) setLookup("missing")
        })
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
    // onChange changes every render; the lookup only depends on these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNl, postcode, number])

  const id = (name: string) => `${prefix}-${name}`

  const postcodeField = (
    <Field
      key="postcode"
      label="Postcode"
      name={id("postal_code")}
      autoComplete={`${prefix} postal-code`}
      inputMode={isNl ? "text" : "numeric"}
      value={value.postal_code}
      onChange={set("postal_code")}
      error={errors.postal_code}
    />
  )
  const numberField = (
    <Field
      key="number"
      label="Huisnummer"
      name={id("house_number")}
      inputMode="numeric"
      value={value.house_number}
      onChange={set("house_number")}
      error={errors.house_number}
    />
  )
  const additionField = (
    <Field
      key="addition"
      label={isNl ? "Toevoeging" : "Bus"}
      name={id("addition")}
      value={value.addition}
      onChange={set("addition")}
    />
  )
  const streetField = (
    <Field
      key="street"
      label="Straat"
      name={id("street")}
      autoComplete={`${prefix} address-line1`}
      value={value.street}
      onChange={set("street")}
      error={errors.street}
    />
  )
  const cityField = (
    <Field
      key="city"
      label={isNl ? "Plaats" : "Gemeente"}
      name={id("city")}
      autoComplete={`${prefix} address-level2`}
      value={value.city}
      onChange={set("city")}
      error={errors.city}
    />
  )

  return (
    <div className="flex flex-col gap-y-3">
      {countries.length > 1 && (
        <div className="relative">
          <label
            htmlFor={id("country_code")}
            className="pointer-events-none absolute left-3.5 top-2 text-xs text-grey-50"
          >
            Land
          </label>
          <select
            id={id("country_code")}
            name={id("country_code")}
            autoComplete={`${prefix} country`}
            value={value.country_code}
            onChange={set("country_code")}
            className="h-[52px] w-full appearance-none rounded-lg border border-grey-30 bg-white pl-3 pr-10 pt-5 pb-1 text-base text-grey-90 outline-none focus:border-brand-700 focus:ring-1 focus:ring-brand-700"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {countryName.of(c.toUpperCase()) ?? c.toUpperCase()}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-grey-60"
          >
            <path
              d="M5 7.5l5 5 5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Voornaam"
          name={id("first_name")}
          autoComplete={`${prefix} given-name`}
          value={value.first_name}
          onChange={set("first_name")}
          error={errors.first_name}
        />
        <Field
          label="Achternaam"
          name={id("last_name")}
          autoComplete={`${prefix} family-name`}
          value={value.last_name}
          onChange={set("last_name")}
          error={errors.last_name}
        />
      </div>

      {isNl ? (
        <>
          {/* Postcode and number first: they fill in street and town. */}
          <div className="grid grid-cols-[4fr_3fr_3fr] gap-3">
            {postcodeField}
            {numberField}
            {additionField}
          </div>
          {lookup === "busy" && (
            <p className="text-sm text-brand-800/70">Adres zoeken…</p>
          )}
          {lookup === "missing" && (
            <p className="text-sm text-brand-800/70">
              We konden dit adres niet vinden. Vul je straat en plaats zelf in.
            </p>
          )}
          <div className="grid grid-cols-1 xsmall:grid-cols-2 gap-3">
            {streetField}
            {cityField}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-[3fr_1.3fr_1.3fr] gap-3">
            {streetField}
            {numberField}
            {additionField}
          </div>
          <div className="grid grid-cols-[2fr_3fr] gap-3">
            {postcodeField}
            {cityField}
          </div>
        </>
      )}

      {showPhone && (
        <Field
          label="Telefoonnummer (optioneel)"
          name={id("phone")}
          type="tel"
          autoComplete={`${prefix} tel`}
          value={value.phone}
          onChange={set("phone")}
        />
      )}
    </div>
  )
}
