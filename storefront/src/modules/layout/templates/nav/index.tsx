import { Suspense } from "react"
import Image from "next/image"

import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import { MagnifyingGlass, ShoppingBag, User } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"
import CountryMenu from "@modules/layout/components/country-menu"
import AnnouncementBar from "@modules/layout/components/announcement-bar"
import { getStoreName, isSearchEnabled } from "@lib/util/env"

// Kept short on purpose: one product line does not need a mega menu, and every
// extra link in the header is a click away from the shirts.
const NAV_LINKS = [
  { href: "/store", label: "Shop" },
  { href: "/#waarom-bamboe", label: "Waarom bamboe" },
  { href: "/#veelgestelde-vragen", label: "Veelgestelde vragen" },
  { href: "/over-ons", label: "Over ons" },
]

export default async function Nav() {
  const regions = await listRegions().then((regions: StoreRegion[]) => regions)

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <AnnouncementBar />
      <header className="relative h-[72px] small:h-[88px] mx-auto border-b border-brand-100 bg-white/95 backdrop-blur">
        <nav className="content-container flex items-center justify-between w-full h-full text-brand-900">
          <div className="flex items-center h-full flex-1 basis-0 gap-x-8">
            <div className="h-full small:hidden">
              <SideMenu regions={regions} />
            </div>
            <LocalizedClientLink
              href="/"
              className="hidden small:flex items-center"
              data-testid="nav-store-link"
              aria-label={`${getStoreName()} home`}
            >
              <Image
                src="/logo-bamboo-first.png"
                alt={getStoreName()}
                width={159}
                height={64}
                priority
                className="h-16 w-auto"
              />
            </LocalizedClientLink>
          </div>

          {/* Mobile: logo centred between menu and cart. */}
          <LocalizedClientLink
            href="/"
            className="small:hidden flex items-center"
            aria-label={`${getStoreName()} home`}
          >
            <Image
              src="/logo-bamboo-first.png"
              alt={getStoreName()}
              width={119}
              height={48}
              priority
              className="h-12 w-auto"
            />
          </LocalizedClientLink>

          <ul className="hidden small:flex items-center gap-x-8 font-display text-sm font-semibold uppercase tracking-wide">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <LocalizedClientLink
                  href={link.href}
                  className="hover:text-brand-600 transition-colors"
                >
                  {link.label}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-x-1 small:gap-x-3 h-full flex-1 basis-0 justify-end">
            <CountryMenu regions={regions} />
            {isSearchEnabled() && (
              <LocalizedClientLink
                className="hidden small:flex p-2 rounded-full hover:bg-brand-50"
                href="/search"
                scroll={false}
                data-testid="nav-search-link"
                aria-label="Zoeken"
              >
                <MagnifyingGlass />
              </LocalizedClientLink>
            )}
            <LocalizedClientLink
              className="hidden small:flex p-2 rounded-full hover:bg-brand-50"
              href="/account"
              data-testid="nav-account-link"
              aria-label="Mijn account"
            >
              <User />
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="flex p-2 rounded-full hover:bg-brand-50"
                  href="/cart"
                  data-testid="nav-cart-link"
                  aria-label="Winkelmand"
                >
                  <ShoppingBag />
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
