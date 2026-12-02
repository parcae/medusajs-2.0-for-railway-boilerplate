"use client"

import { Button } from "@medusajs/ui"
import { useEffect } from "react"

import InteractiveLink from "@modules/common/components/interactive-link"

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)] px-6">
      <h1 className="text-2xl-semi text-ui-fg-base">
        Afrekenen lukt even niet
      </h1>
      <p className="text-small-regular text-ui-fg-base text-center max-w-md">
        Er ging iets mis bij het laden van de checkout. Je winkelmand is
        bewaard en er is niets afgeschreven.
      </p>
      {error.digest && (
        <p className="text-small-regular text-ui-fg-muted">
          Referentie: {error.digest}
        </p>
      )}
      <Button onClick={reset} variant="secondary">
        Opnieuw proberen
      </Button>
      <InteractiveLink href="/cart">Terug naar winkelmand</InteractiveLink>
    </div>
  )
}
