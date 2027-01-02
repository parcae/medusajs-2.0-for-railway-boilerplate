import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import { getStoreName } from "@lib/util/env"

// A focused checkout: no menu or footer links to wander off to, only the way
// back to the cart, the logo and a line of reassurance.
export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-white relative small:min-h-screen">
      <div className="h-20 bg-white border-b border-brand-100">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-sm text-brand-800 flex items-center gap-x-2 flex-1 basis-0 hover:text-brand-600"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="hidden small:block">Terug naar winkelmand</span>
            <span className="block small:hidden">Terug</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            data-testid="store-link"
            aria-label={`${getStoreName()} home`}
          >
            <Image
              src="/logo-bamboo-first.png"
              alt={getStoreName()}
              width={119}
              height={48}
              className="h-12 w-auto"
            />
          </LocalizedClientLink>
          <div className="flex-1 basis-0 hidden small:flex justify-end text-xs text-brand-800/80">
            Veilig betalen via Mollie
          </div>
          <div className="flex-1 basis-0 small:hidden" />
        </nav>
      </div>
      <div
        className="relative"
        data-testid="checkout-container"
        data-clarity-mask="true"
      >
        {children}
      </div>
    </div>
  )
}
