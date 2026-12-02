"use client"

import { Button } from "@medusajs/ui"
import { useEffect } from "react"

import InteractiveLink from "@modules/common/components/interactive-link"

export default function Error({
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
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Er ging iets mis</h1>
      <p className="text-small-regular text-ui-fg-base text-center max-w-md">
        Deze pagina kon niet worden geladen. Probeer het opnieuw, en neem
        contact met ons op als het blijft gebeuren.
      </p>
      {error.digest && (
        <p className="text-small-regular text-ui-fg-muted">
          Referentie: {error.digest}
        </p>
      )}
      <Button onClick={reset} variant="secondary">
        Opnieuw proberen
      </Button>
      <InteractiveLink href="/">Naar de homepage</InteractiveLink>
    </div>
  )
}
