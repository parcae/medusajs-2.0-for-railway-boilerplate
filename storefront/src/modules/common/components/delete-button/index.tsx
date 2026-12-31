"use client"

import { deleteLineItem } from "@lib/data/cart"
import { announceCartChange } from "@lib/util/cart-adding"
import { Spinner, Trash } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

const DeleteButton = ({
  id,
  children,
  className,
  "data-testid": dataTestId,
}: {
  id: string
  children?: React.ReactNode
  className?: string
  "data-testid"?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()
  const [, startTransition] = useTransition()

  const handleDelete = async (id: string) => {
    setIsDeleting(true)
    await deleteLineItem(id)
      .then(() => {
        announceCartChange()
        // The cart page is rendered on the server and shows the same line.
        startTransition(() => router.refresh())
      })
      .catch(() => {
        setIsDeleting(false)
      })
  }

  return (
    <div
      className={clx(
        "flex items-center justify-between text-small-regular",
        className
      )}
    >
      <button
        type="button"
        className="flex gap-x-1 text-ui-fg-subtle hover:text-ui-fg-base cursor-pointer"
        onClick={() => handleDelete(id)}
        disabled={isDeleting}
        // On the cart page this button has no visible text, so without a label
        // it is announced as just "button" and cannot be identified.
        aria-label={children ? undefined : "Verwijder uit winkelmand"}
        data-testid={dataTestId}
      >
        {isDeleting ? <Spinner className="animate-spin" /> : <Trash />}
        {children ? <span>{children}</span> : null}
      </button>
    </div>
  )
}

export default DeleteButton
