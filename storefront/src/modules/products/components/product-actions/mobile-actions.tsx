"use client"

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { Button, clx } from "@medusajs/ui"
import React, { Fragment, useMemo } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import ErrorMessage from "@modules/checkout/components/error-message"
import ChevronDown from "@modules/common/icons/chevron-down"
import X from "@modules/common/icons/x"

import { getProductPrice } from "@lib/util/get-product-price"
import OptionSelect from "./option-select"
import { isSizeOption } from "@lib/util/sizes"
import { isPackOption } from "@lib/util/packs"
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

  const pick = (title: string, value: string) => {
    updateOptions(title, value)
    // With a size and a pack to choose, the sheet stays open after the pack,
    // the first of the two; picking the size, the last choice, closes it.
    if (isSizeOption(title) || (product.options?.length ?? 0) < 2) {
      close()
    }
  }

  return (
    <>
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
              <div className="flex gap-x-2 lg:w-[420px] lg:shrink-0">
                {hasOptions && (
                  <button
                    type="button"
                    onClick={open}
                    className="flex items-center justify-between gap-x-2 h-12 px-4 rounded-lg border border-brand-200 text-sm font-semibold min-w-[96px]"
                    data-testid="mobile-actions-button"
                    aria-label="Maat of aantal wijzigen"
                  >
                    <span>
                      {variant
                        ? Object.entries(options)
                            .sort(([a]) => (isSizeOption(a) ? -1 : 1))
                            .map(([, value]) => value)
                            .join(" · ")
                        : "Maat"}
                    </span>
                    <ChevronDown />
                  </button>
                )}
                <Button
                  onClick={handleAddToCart}
                  disabled={!inStock || !variant}
                  className="flex-1 h-12 text-base"
                  isLoading={isAdding}
                  data-testid="mobile-cart-button"
                >
                  {!variant
                    ? "Kies je maat"
                    : !inStock
                    ? "Uitverkocht"
                    : "In winkelmand"}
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
      </div>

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
                      <OptionSelect
                        key={option.id}
                        option={option}
                        current={options[option.title ?? ""]}
                        updateOption={pick}
                        title={option.title ?? ""}
                        isAvailable={isAvailable(option.title ?? "")}
                        disabled={optionsDisabled}
                        data-testid="product-options"
                      />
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
