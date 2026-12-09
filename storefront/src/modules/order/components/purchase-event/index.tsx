"use client"

import { useEffect } from "react"

import { TrackedItem, trackEvent } from "@lib/util/analytics"

/**
 * The purchase event for GA4 and the Meta Pixel, from the order confirmation
 * page. Remembered in localStorage per order, so a reload or a visit from the
 * confirmation email does not count the sale twice; both also dedupe on the
 * transaction id on their side.
 */
export default function PurchaseEvent({
  orderId,
  currency,
  value,
  shipping,
  tax,
  items,
}: {
  orderId: string
  currency: string
  value: number
  shipping: number
  tax: number
  items: TrackedItem[]
}) {
  useEffect(() => {
    const key = `bf_purchase_${orderId}`
    try {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, "1")
    } catch {}
    trackEvent("purchase", {
      transactionId: orderId,
      currency,
      value,
      shipping,
      tax,
      items,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId])

  return null
}
