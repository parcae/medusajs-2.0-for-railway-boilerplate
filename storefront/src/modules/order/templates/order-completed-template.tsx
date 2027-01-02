import { Heading } from "@medusajs/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { HttpTypes } from "@medusajs/types"
import PurchaseEvent from "@modules/order/components/purchase-event"
import { lineItemsForTracking } from "@lib/util/analytics"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  return (
    <div className="py-8 small:py-12 min-h-[calc(100vh-64px)]">
      <div className="content-container flex flex-col justify-center items-center gap-y-10 max-w-4xl h-full w-full">
        {/* Padded card like the cart and checkout; upstream ran the text up
            to the edge of the white block. */}
        <div
          className="flex flex-col gap-6 max-w-4xl h-full w-full rounded-2xl bg-white border border-brand-100 px-6 py-8 small:px-12 small:py-12"
          data-testid="order-complete-container"
          data-clarity-mask="true"
        >
          <Heading
            level="h1"
            className="flex flex-col gap-y-3 text-ui-fg-base text-3xl mb-4"
          >
            <span>Bedankt voor je bestelling!</span>
            <span>Je bestelling is geplaatst.</span>
          </Heading>
          <PurchaseEvent
            orderId={String(order.display_id ?? order.id)}
            currency={order.currency_code}
            value={Number(order.total ?? 0)}
            shipping={Number(order.shipping_total ?? 0)}
            tax={Number(order.tax_total ?? 0)}
            items={lineItemsForTracking(order.items)}
          />
          <OrderDetails order={order} />
          <Heading level="h2" className="flex flex-row text-3xl-regular">
            Overzicht
          </Heading>
          <Items items={order.items} />
          <CartTotals totals={order} />
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
