import { seasonalCopy } from "@lib/util/season"
import { PaymentMethodsText } from "@modules/common/components/payment-methods"

/**
 * The thin bar above the header. Only facts the store can stand behind go
 * here: shipping prices come from the shipping options in the admin, so change
 * this text when those change. The third message follows the season.
 */

export default function AnnouncementBar() {
  const MESSAGES = [
    "Gratis verzending vanaf € 50 · voordeelpacks van 2 en 4 shirts",
    <>
      Veilig betalen met <PaymentMethodsText />
    </>,
    seasonalCopy().announcement,
  ]
  return (
    <div className="bg-brand-900 text-white text-xs">
      <div className="content-container flex items-center justify-center small:justify-between h-8 gap-x-6">
        {MESSAGES.map((message, i) => (
          <span
            key={i}
            className={i === 0 ? "font-medium" : "hidden small:inline"}
          >
            {message}
          </span>
        ))}
      </div>
    </div>
  )
}
