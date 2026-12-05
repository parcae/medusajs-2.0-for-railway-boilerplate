import { Icon } from "@modules/home/components/why-bamboo/icons"

/**
 * The reassurance right under the add to cart button, where the doubt is.
 * Facts only: the shipping prices are the shipping options in the admin, and
 * 14 days to withdraw is the legal minimum for an online purchase in the EU.
 */
export default function BuyBoxTrust() {
  return (
    <div className="flex flex-col gap-y-4">
      <ul className="grid grid-cols-1 gap-y-2.5 text-sm">
        <TrustItem icon="truck">
          <strong className="font-semibold">Gratis verzending</strong> vanaf €
          50, daaronder NL € 4,95 · BE € 5,95
        </TrustItem>
        <TrustItem icon="return">
          <strong className="font-semibold">14 dagen bedenktijd</strong>: niet
          tevreden? Stuur het terug.
        </TrustItem>
        <TrustItem icon="lock">
          <strong className="font-semibold">Veilig betalen</strong> via Mollie
        </TrustItem>
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        {["iDEAL", "Bancontact"].map((m) => (
          <span
            key={m}
            className="rounded-md border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-800"
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}

const TrustItem = ({
  icon,
  children,
}: {
  icon: "truck" | "return" | "lock"
  children: React.ReactNode
}) => (
  <li className="flex items-start gap-x-2.5">
    <span className="mt-0.5 text-brand-600">
      <Icon name={icon} className="w-4 h-4" />
    </span>
    <span className="text-brand-900/90">{children}</span>
  </li>
)
