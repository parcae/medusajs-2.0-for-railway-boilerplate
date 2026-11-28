"use client"

import { Heading, Text, clx } from "@medusajs/ui"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { getStoreName } from "@lib/util/env"

const Review = ({ cart }: { cart: any }) => {
  const searchParams = useSearchParams()

  const isOpen = searchParams.get("step") === "review"
  // Set by /api/payment-return when the buyer came back from Mollie unpaid.
  const paymentFailed = searchParams.get("payment") === "failed"

  const paidByGiftcard =
    cart?.gift_cards && cart?.gift_cards?.length > 0 && cart?.total === 0

  const previousStepsCompleted =
    cart.shipping_address &&
    cart.shipping_methods.length > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="bg-white">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-3xl-regular gap-x-2 items-baseline",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          Overzicht
        </Heading>
      </div>
      {isOpen && previousStepsCompleted && (
        <>
          {paymentFailed && (
            <div
              className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
              data-testid="payment-failed-notice"
            >
              De betaling is niet gelukt of geannuleerd. Je winkelmand staat nog
              klaar, dus je kunt het gewoon opnieuw proberen.
            </div>
          )}
          <div className="flex items-start gap-x-1 w-full mb-6">
            <div className="w-full">
              <Text className="txt-medium-plus text-ui-fg-base mb-1">
                Door op afrekenen te klikken ga je akkoord met de{" "}
                <a href="terms" className="underline">
                  algemene voorwaarden
                </a>{" "}
                en het{" "}
                <a href="returns" className="underline">
                  retourbeleid
                </a>{" "}
                van {getStoreName()}, en heb je het{" "}
                <a href="privacy" className="underline">
                  privacybeleid
                </a>{" "}
                gelezen.
              </Text>
            </div>
          </div>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
