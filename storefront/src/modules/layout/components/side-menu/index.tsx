"use client"

import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { HttpTypes } from "@medusajs/types"
import { useParams, usePathname } from "next/navigation"
import { Fragment, useMemo, useState, useTransition } from "react"
import ReactCountryFlag from "react-country-flag"

import { updateRegion } from "@lib/data/cart"
import { getStoreName } from "@lib/util/env"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ITEMS: [string, string][] = [
  ["Home", "/"],
  ["Alle T-shirts", "/store"],
  ["Maatgids", "/maatgids"],
  ["Waarom bamboe", "/#waarom-bamboe"],
  ["Over ons", "/over-ons"],
  ["Herkomst & materiaal", "/herkomst"],
  ["Artikelen", "/artikelen"],
  ["Veelgestelde vragen", "/#veelgestelde-vragen"],
  ["Zoeken", "/search"],
  ["Mijn account", "/account"],
]

// The backend names countries in English; the shop speaks Dutch.
const countryName = new Intl.DisplayNames(["nl"], { type: "region" })

/**
 * The phone menu as a solid drawer from the left over a dimmed page, the
 * mirror of the cart drawer. The old see-through panel let the page show
 * through the links, which made it hard to read.
 */
const SideMenu = ({ regions }: { regions: HttpTypes.StoreRegion[] | null }) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid="nav-menu-button"
        className="h-full flex items-center focus:outline-none"
      >
        Menu
      </button>

      <Transition show={open} as={Fragment}>
        <Dialog as="div" className="relative z-[70]" onClose={close}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-brand-900/50" aria-hidden />
          </TransitionChild>

          <div className="fixed inset-y-0 left-0 flex w-full max-w-sm pr-10">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="ease-in duration-150"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <DialogPanel
                className="flex h-full w-full flex-col bg-cream text-brand-900 shadow-xl"
                data-testid="nav-menu-popup"
              >
                <div className="flex items-center justify-between px-6 h-16 border-b border-brand-100">
                  <span className="font-display font-semibold">Menu</span>
                  <button
                    type="button"
                    data-testid="close-menu-button"
                    onClick={close}
                    aria-label="Menu sluiten"
                    className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center hover:bg-brand-50"
                  >
                    <XMark />
                  </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-6 py-4">
                  <ul className="flex flex-col">
                    {ITEMS.map(([name, href]) => (
                      <li key={name}>
                        <LocalizedClientLink
                          href={href}
                          onClick={close}
                          className="block py-3 text-xl font-display font-semibold border-b border-brand-100 hover:text-brand-700"
                          data-testid={`${name.toLowerCase()}-link`}
                        >
                          {name}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="px-6 py-5 border-t border-brand-100 flex flex-col gap-y-4">
                  {regions && <CountryChoice regions={regions} />}
                  <p className="text-xs text-brand-800/70">
                    © {new Date().getFullYear()} {getStoreName()}. Alle rechten
                    voorbehouden.
                  </p>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

/**
 * Which country the shop is shown for: the /nl or /be in every address. It
 * picks the region (prices, tax, currency) and the country the checkout
 * starts with. Both countries sit in one region today, so prices are the same;
 * the shipping cost still follows the delivery address at checkout.
 */
const CountryChoice = ({ regions }: { regions: HttpTypes.StoreRegion[] }) => {
  const { countryCode } = useParams()
  const currentPath = usePathname().split(`/${countryCode}`)[1] ?? ""
  const [pending, startTransition] = useTransition()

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

  if (countries.length < 2) {
    return null
  }

  return (
    <div className="flex flex-col gap-y-2">
      <span className="text-sm text-brand-800/80">Verzenden naar</span>
      <div className="flex gap-2" data-testid="shipping-to-choices">
        {countries.map((c) => {
          const selected = c.code === countryCode
          return (
            <button
              key={c.code}
              type="button"
              disabled={selected || pending}
              onClick={() =>
                startTransition(() => updateRegion(c.code, currentPath))
              }
              className={clx(
                "flex items-center gap-x-2 h-10 px-4 rounded-lg border text-sm transition-colors",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50 font-semibold"
                  : "border-brand-200 bg-white hover:border-brand-500"
              )}
              data-testid={`select-${c.code}-choice`}
            >
              <ReactCountryFlag
                svg
                style={{ width: "16px", height: "16px" }}
                countryCode={c.code}
              />
              {c.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SideMenu
