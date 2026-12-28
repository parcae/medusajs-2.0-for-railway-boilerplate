"use client"

import { useLinkStatus } from "next/link"

/**
 * Marks the cut that was just picked while its page loads. The page on screen
 * stays until the new one is complete, so without this a tap on a slow phone
 * connection would seem to do nothing. Must be rendered inside the link.
 */
const Pending = () => {
  const { pending } = useLinkStatus()
  return pending ? (
    <span
      className="absolute inset-0 rounded-lg ring-2 ring-inset ring-brand-700 bg-brand-100/40 animate-pulse"
      aria-hidden="true"
    />
  ) : null
}

export default Pending
