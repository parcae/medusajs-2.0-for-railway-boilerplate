import { Container, Heading, Text } from "@medusajs/ui"

import { isMollie, isStripe, paymentInfoMap } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

// The method the buyer paid with, as Mollie reports it in the payment data.
// The provider's own title ("iDEAL, Bancontact en meer") only says what was
// on offer.
const MOLLIE_METHOD_NAMES: Record<string, string> = {
  ideal: "iDEAL",
  bancontact: "Bancontact",
  creditcard: "Creditcard",
  paypal: "PayPal",
  applepay: "Apple Pay",
  kbc: "KBC/CBC-Betaalknop",
  belfius: "Belfius Pay Button",
  klarna: "Klarna",
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]
  const mollieMethod =
    payment && isMollie(payment.provider_id)
      ? (payment.data?.method as string | undefined)
      : undefined
  const methodName =
    (mollieMethod && MOLLIE_METHOD_NAMES[mollieMethod]) ||
    (payment ? paymentInfoMap[payment.provider_id]?.title : undefined)

  return (
    <div>
      <Heading level="h2" className="flex flex-row text-3xl-regular my-6">
        Betaling
      </Heading>
      <div>
        {payment && (
          <div className="flex items-start gap-x-1 w-full">
            <div className="flex flex-col w-1/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Betaalmethode
              </Text>
              <Text
                className="txt-medium text-ui-fg-subtle"
                data-testid="payment-method"
              >
                {methodName}
              </Text>
            </div>
            <div className="flex flex-col w-2/3">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Betaalgegevens
              </Text>
              <div className="flex gap-2 txt-medium text-ui-fg-subtle items-center">
                <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                  {paymentInfoMap[payment.provider_id]?.icon}
                </Container>
                <Text data-testid="payment-amount">
                  {isStripe(payment.provider_id) && payment.data?.card_last4
                    ? `**** **** **** ${payment.data.card_last4}`
                    : `${convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      })} betaald op ${new Date(
                        payment.created_at ?? ""
                      ).toLocaleString("nl-NL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Europe/Amsterdam",
                      })}`}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
