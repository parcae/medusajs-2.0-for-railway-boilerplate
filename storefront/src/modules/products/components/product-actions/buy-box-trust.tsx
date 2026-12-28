"use client"

import { HttpTypes } from "@medusajs/types"
import { useParams } from "next/navigation"

import {
  FREE_SHIPPING_FROM,
  SHIPPING_TO,
  isPackOption,
  money,
  optionValue,
  packCount,
  packLabel,
} from "@lib/util/packs"
import { Icon } from "@modules/home/components/why-bamboo/icons"
import { PaymentMethodBadges } from "@modules/common/components/payment-methods"

/**
 * The reassurance right under the add to cart button, where the doubt is.
 * Facts only: the shipping prices are the shipping options in the admin, and
 * 14 days to withdraw is the legal minimum for an online purchase in the EU.
 * The shipping line follows the chosen pack, so it says what this order costs
 * and not only from which amount shipping is free.
 */
export default function BuyBoxTrust({
  variant,
}: {
  variant?: HttpTypes.StoreProductVariant
}) {
  const countryCode = (useParams().countryCode as string)?.toLowerCase()
  const own = SHIPPING_TO[countryCode] ?? SHIPPING_TO.nl
  const others = Object.values(SHIPPING_TO).filter((c) => c !== own)
  const amount = variant?.calculated_price?.calculated_amount ?? 0
  const count = packCount(optionValue(variant, isPackOption))

  return (
    <div className="flex flex-col gap-y-4">
      <ul className="grid grid-cols-1 gap-y-3 text-sm">
        {amount >= FREE_SHIPPING_FROM ? (
          <TrustItem icon="truck" title="Gratis verzending">
            Bij {packLabel(count)}, in{" "}
            {Object.values(SHIPPING_TO)
              .map((c) => c.name)
              .join(" en ")}
          </TrustItem>
        ) : (
          <TrustItem icon="truck" title={`Verzending ${money(own.price)}`}>
            {others.map((c) => `${c.name} ${money(c.price)} · `)}
            gratis vanaf {money(FREE_SHIPPING_FROM)}
          </TrustItem>
        )}
        <TrustItem icon="return" title="14 dagen bedenktijd">
          Niet tevreden? Stuur het terug.
        </TrustItem>
        <TrustItem icon="lock" title="Veilig betalen">
          Via Mollie
        </TrustItem>
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <PaymentMethodBadges className="rounded-md border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-800" />
      </div>
    </div>
  )
}

const TrustItem = ({
  icon,
  title,
  children,
}: {
  icon: "truck" | "return" | "lock"
  title: string
  children: React.ReactNode
}) => (
  <li className="flex items-start gap-x-2.5">
    <span className="mt-0.5 text-brand-600">
      <Icon name={icon} className="w-4 h-4" />
    </span>
    <span className="flex flex-col">
      <span className="font-semibold text-brand-900/90">{title}</span>
      <span className="text-brand-800">{children}</span>
    </span>
  </li>
)
