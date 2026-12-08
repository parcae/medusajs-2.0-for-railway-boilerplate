"use client"

import { clx } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { useParams, usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import ReactCountryFlag from "react-country-flag"

import { updateRegion } from "@lib/data/cart"

// The backend names countries in English; the shop speaks Dutch.
const countryName = new Intl.DisplayNames(["nl"], { type: "region" })

/**
 * The desktop counterpart of the country choice in the phone menu: a flag
 * button in the header that opens a short list. The phone menu is hidden from
 * the small breakpoint up and the desktop header had no way to switch between
 * /nl and /be at all. Same action as the phone menu (updateRegion), so the
 * cart follows the shopper to the other country.
 */
const CountryMenu = ({ regions }: { regions: HttpTypes.StoreRegion[] }) => {
  const { countryCode } = useParams()
  const currentPath = usePathname().split(`/${countryCode}`)[1] ?? ""
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const root = useRef<HTMLDivElement>(null)

  const countries = useMemo(
    () =>
      regions
        .flatMap((r) => r.countries ?? [])
        .map((c) => c.iso_2)
        .filter((c): c is string => !!c)
        .map((code) => ({
          code,
          name: countryName.of(code.toUpperCase()) ?? code.toUpperCase(),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "nl")),
    [regions]
  )

  useEffect(() => {
    if (!open) {
      return
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  // One country needs no choice.
  if (countries.length < 2) {
    return null
  }

  const current = countries.find((c) => c.code === countryCode)

  return (
    <div ref={root} className="relative hidden small:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Verzenden naar: ${current?.name ?? ""}`}
        className="flex items-center gap-x-2 h-10 px-3 rounded-full hover:bg-brand-50 text-sm font-semibold"
        data-testid="country-menu-button"
      >
        {current && (
          <ReactCountryFlag
            svg
            style={{ width: "18px", height: "18px" }}
            countryCode={current.code}
          />
        )}
        <span className="uppercase">{current?.code ?? ""}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full mt-2 min-w-[200px] rounded-lg border border-brand-100 bg-white p-1 shadow-lg z-[60]"
          data-testid="country-menu-options"
        >
          <li className="px-3 pt-2 pb-1 text-xs text-brand-800/70">
            Verzenden naar
          </li>
          {countries.map((c) => {
            const selected = c.code === countryCode
            return (
              <li key={c.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  disabled={selected || pending}
                  onClick={() =>
                    startTransition(() => updateRegion(c.code, currentPath))
                  }
                  className={clx(
                    "flex w-full items-center gap-x-2 rounded-md px-3 py-2 text-sm text-left transition-colors",
                    selected
                      ? "bg-brand-50 font-semibold"
                      : "hover:bg-brand-50"
                  )}
                  data-testid={`country-menu-option-${c.code}`}
                >
                  <ReactCountryFlag
                    svg
                    style={{ width: "16px", height: "16px" }}
                    countryCode={c.code}
                  />
                  {c.name}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default CountryMenu
