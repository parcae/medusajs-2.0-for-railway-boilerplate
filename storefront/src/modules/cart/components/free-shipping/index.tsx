import { FREE_SHIPPING_FROM, money } from "@lib/util/packs"

/**
 * How far the cart is from free shipping, under the items. item_total is what
 * the shipping price rule compares (items including tax), so pass that. Below
 * the threshold it also says what gets there, because a 2-pack alone stays
 * under it and the 4-pack does not.
 */
export default function FreeShipping({
  itemTotal,
  currencyCode,
}: {
  itemTotal: number
  currencyCode: string
}) {
  const missing = Math.max(
    0,
    Math.round((FREE_SHIPPING_FROM - itemTotal) * 100) / 100
  )
  const progress = Math.min(100, (itemTotal / FREE_SHIPPING_FROM) * 100)

  return (
    <div className="flex flex-col gap-y-1.5" data-testid="free-shipping">
      <p className="text-sm">
        {missing > 0 ? (
          <>
            Nog <strong>{money(missing, currencyCode)}</strong> tot gratis
            verzending
          </>
        ) : (
          <strong className="text-brand-700">
            Je bestelling wordt gratis verzonden
          </strong>
        )}
      </p>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-brand-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FREE_SHIPPING_FROM}
        aria-valuenow={Math.min(itemTotal, FREE_SHIPPING_FROM)}
        aria-label="Voortgang naar gratis verzending"
      >
        <div
          className="h-full rounded-full bg-brand-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      {missing > 0 && (
        <p className="text-xs text-brand-800/70">
          Tip: een 4-pack is het voordeligst per shirt en wordt altijd gratis
          verzonden.
        </p>
      )}
    </div>
  )
}
