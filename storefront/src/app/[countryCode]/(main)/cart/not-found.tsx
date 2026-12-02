import { Metadata } from "next"

import InteractiveLink from "@modules/common/components/interactive-link"

export const metadata: Metadata = {
  title: "404",
  description: "Er ging iets mis",
}

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Pagina niet gevonden</h1>
      <p className="text-small-regular text-ui-fg-base">
        Deze winkelmand bestaat niet (meer). Wis je cookies en probeer het
        opnieuw.
      </p>
      <InteractiveLink href="/">Naar de homepage</InteractiveLink>
    </div>
  )
}
