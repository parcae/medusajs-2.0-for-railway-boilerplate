"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { ShoppingBag } from "@medusajs/icons"
import { Button, clx } from "@medusajs/ui"
import React, { Fragment, useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"

import useToggleState from "@lib/hooks/use-toggle-state"
import ErrorMessage from "@modules/checkout/components/error-message"
import ChevronDown from "@modules/common/icons/chevron-down"
import X from "@modules/common/icons/x"

import { getProductPrice } from "@lib/util/get-product-price"
import OptionSelect from "./option-select"
import { isSizeOption } from "@lib/util/sizes"
import {
  isPackOption,
  packCount,
  packLabel,
  packPrices,
  money,
} from "@lib/util/packs"
import { HttpTypes } from "@medusajs/types"

type MobileActionsProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  options: Record<string, string | undefined>
  updateOptions: (title: string, value: string) => void
  isAvailable: (title: string) => (value: string) => boolean
  inStock?: boolean
  handleAddToCart: () => void
  isAdding?: boolean
  error?: string | null
  show: boolean
  optionsDisabled: boolean
}

/**
 * The add to cart bar that sticks to the bottom of the screen on phones for
 * the whole product page, so buying is one tap away wherever the shopper has
 * scrolled; globals.css pads the footer so nothing hides behind it. On a
 * desktop it slides in only once the buy box's button is out of view (see
 * useBarVisibility in index.tsx), laid out as a single row. One row: the chosen size (tap to change) and
 * the button. The size sheet closes as soon as a size is picked, because the
 * only thing left to do then is add to cart.
 *
 * The pack (1, 2 or 4 shirts) is part of that choice. On a desktop there is
 * room for it as a three segment control next to the size; on a phone the row
 * is full, so the size button names both ("M · 2 shirts") and opens the sheet
 * with the pack first.
 */
const MobileActions: React.FC<MobileActionsProps> = ({
  product,
  variant,
  options,
  updateOptions,
  isAvailable,
  inStock,
  handleAddToCart,
  isAdding,
  error,
  show,
  optionsDisabled,
}) => {
  const { state, open, close } = useToggleState()

  const price = getProductPrice({
    product: product,
    variantId: variant?.id,
  })

  const selectedPrice = useMemo(() => {
    if (!price) {
      return null
    }
    const { variantPrice, cheapestPrice } = price

    return variantPrice || cheapestPrice || null
  }, [price])

  const hasOptions = (product.variants?.length ?? 0) > 1

  const packOption = product.options?.find((o) => isPackOption(o.title))
  const packs = useMemo(() => packPrices(product), [product])
  const showPacks = !!packOption && packs.length > 1
  const currentPack = packOption ? options[packOption.title ?? ""] : undefined
  const currentSize = Object.entries(options).find(([title]) =>
    isSizeOption(title)
  )?.[1]

  const pick = (title: string, value: string) => {
    updateOptions(title, value)
    // With a size and a pack to choose, the sheet stays open after the pack,
    // the first of the two; picking the size, the last choice, closes it.
    if (isSizeOption(title) || (product.options?.length ?? 0) < 2) {
      close()
    }
  }

  // The bar is rendered into <body>, not where this component sits. The buy
  // box it belongs to is position: sticky on desktop, which makes it a
  // stacking context of its own, so a z-index on the bar only ranked it among
  // the buy box's own children and the gallery photos, later in the page,
  // scrolled over it. Inside <body> its z-index competes with the page itself.
  // Mounted first, since the server has no <body> to render into; the bar is
  // never visible before the first effect anyway.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <>
      {mounted &&
        createPortal(
          <div
            // No z-index meant this sticky add-to-cart bar sat in normal stacking
            // order, so positioned page content (the related-products thumbnails)
            // painted over it and swallowed taps. Below the nav, above content.
            className={clx("inset-x-0 bottom-0 fixed z-40", {
              "pointer-events-none": !show,
            })}
          >
            <Transition
              as={Fragment}
              show={show}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-full"
              enterTo="opacity-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-full"
            >
              <div
                className="bg-white border-t border-brand-100 shadow-[0_-4px_16px_rgba(31,42,26,0.08)] px-4 lg:px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
                data-testid="mobile-actions"
              >
                <div className="flex flex-col gap-y-2 lg:flex-row lg:items-center lg:gap-x-8 lg:max-w-[1440px] lg:mx-auto">
                  <div className="flex items-center justify-between text-sm lg:flex-1 lg:justify-start lg:gap-x-4 lg:text-base min-w-0">
                    <span
                      className="truncate pr-3 lg:font-semibold"
                      data-testid="mobile-title"
                    >
                      {product.title}
                    </span>
                    {selectedPrice && (
                      <span className="font-bold shrink-0">
                        {selectedPrice.calculated_price}
                      </span>
                    )}
                  </div>
                  {showPacks && packOption && (
                    <div
                      className="hidden lg:flex shrink-0 gap-x-1 rounded-lg border border-brand-200 bg-white p-1"
                      role="radiogroup"
                      aria-label="Aantal shirts"
                      data-testid="bar-pack-options"
                    >
                      {packs.map((pack) => {
                        const selected = pack.value === currentPack
                        const available = isAvailable(packOption.title ?? "")(
                          pack.value
                        )
                        return (
                          <button
                            key={pack.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={optionsDisabled}
                            onClick={() =>
                              updateOptions(packOption.title ?? "", pack.value)
                            }
                            title={
                              pack.count > 1
                                ? `${money(
                                    pack.perShirt,
                                    pack.currency
                                  )} per shirt`
                                : undefined
                            }
                            className={clx(
                              "h-10 px-3 rounded-md text-sm font-semibold transition-colors cursor-pointer",
                              selected
                                ? "bg-brand-700 text-white"
                                : "text-brand-900 hover:bg-brand-50",
                              !available &&
                                !selected &&
                                "line-through text-brand-900/40"
                            )}
                            data-testid="bar-pack-button"
                          >
                            {packLabel(pack.count)}
                          </button>
                        )
                      })}
                    </div>
                  )}
                  <div className="flex gap-x-2 lg:w-[360px] lg:shrink-0">
                    {hasOptions && (
                      <button
                        type="button"
                        onClick={open}
                        // A fixed width that fits the longest choice, "XXL · 4
                        // shirts". Sized by its text, the button grew and
                        // shrank with every size, and the cart button with it.
                        className={clx(
                          "flex items-center justify-between gap-x-2 h-12 px-3.5 rounded-lg border border-brand-200 text-sm font-semibold whitespace-nowrap shrink-0 lg:w-24",
                          showPacks ? "w-[152px]" : "w-24"
                        )}
                        data-testid="mobile-actions-button"
                        aria-label="Maat of aantal wijzigen"
                      >
                        {/* Size and pack by name on a phone, where the pack has no
                        control of its own in the bar; the size alone on a
                        desktop, where it does. */}
                        <span>
                          {variant ? (
                            <>
                              <span
                                className={showPacks ? "lg:hidden" : undefined}
                              >
                                {[
                                  currentSize,
                                  showPacks && currentPack
                                    ? packLabel(packCount(currentPack))
                                    : undefined,
                                ]
                                  .filter(Boolean)
                                  .join(" · ") ||
                                  Object.values(options)
                                    .filter(Boolean)
                                    .join(" · ")}
                              </span>
                              {showPacks && (
                                <span className="hidden lg:inline">
                                  {currentSize}
                                </span>
                              )}
                            </>
                          ) : (
                            "Maat"
                          )}
                        </span>
                        <ChevronDown />
                      </button>
                    )}
                    <Button
                      onClick={handleAddToCart}
                      disabled={!inStock || !variant}
                      className="flex-1 min-w-0 px-1 min-[360px]:px-2 h-12 text-sm min-[360px]:text-base whitespace-nowrap"
                      isLoading={isAdding}
                      data-testid="mobile-cart-button"
                    >
                      {!variant ? (
                        "Kies je maat"
                      ) : !inStock ? (
                        "Uitverkocht"
                      ) : (
                        <>
                          <ShoppingBag className="shrink-0" />
                          In winkelmand
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                {/* A phone shopper taps the bar, not the block further up the page,
                so a failed add has to report itself here too. */}
                <ErrorMessage
                  error={error}
                  data-testid="mobile-add-product-error-message"
                />
              </div>
            </Transition>
          </div>,
          document.body
        )}

      <Transition show={state} as={Fragment}>
        <Dialog as="div" className="relative z-[75]" onClose={close}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-brand-900/40" />
          </TransitionChild>

          <div className="fixed inset-x-0 bottom-0">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="translate-y-full"
              enterTo="translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="translate-y-0"
              leaveTo="translate-y-full"
            >
              <DialogPanel
                className="w-full rounded-t-2xl bg-white px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                data-testid="mobile-actions-modal"
              >
                <div className="flex items-center justify-between mb-4">
                  <DialogTitle className="font-display text-lg font-semibold">
                    {(product.options?.length ?? 0) > 1
                      ? "Kies je maat en aantal"
                      : "Kies je maat"}
                  </DialogTitle>
                  <button
                    onClick={close}
                    className="w-10 h-10 -mr-2 rounded-full flex justify-center items-center hover:bg-brand-50"
                    data-testid="close-modal-button"
                    aria-label="Sluiten"
                  >
                    <X />
                  </button>
                </div>
                <div className="flex flex-col gap-y-6">
                  {[...(product.options || [])]
                    .sort((a) => (isPackOption(a.title) ? -1 : 1))
                    .map((option) => (
                      // On a desktop the bar has its own pack control, so the
                      // sheet keeps the size only.
                      <div
                        key={option.id}
                        className={
                          showPacks && isPackOption(option.title)
                            ? "lg:hidden"
                            : undefined
                        }
                      >
                        <OptionSelect
                          option={option}
                          current={options[option.title ?? ""]}
                          updateOption={pick}
                          title={option.title ?? ""}
                          isAvailable={isAvailable(option.title ?? "")}
                          disabled={optionsDisabled}
                          data-testid="product-options"
                        />
                      </div>
                    ))}
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileActions
