"use client"

import { Button } from "@medusajs/ui"
import { isEqual } from "lodash"
import { useParams, useRouter } from "next/navigation"
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react"

import OptionSelect from "@modules/products/components/product-actions/option-select"

import ErrorMessage from "@modules/checkout/components/error-message"
import MobileActions from "./mobile-actions"
import ProductPrice from "../product-price"
import { addToCart } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { sizeRank } from "@lib/util/sizes"
import BuyBoxTrust from "./buy-box-trust"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  // Rendered between the price and the size: the benefits and the model
  // switcher, which are server components and so come in from the page.
  highlights?: React.ReactNode
  modelSwitcher?: React.ReactNode
}

const optionsAsKeymap = (variantOptions: any) => {
  return variantOptions?.reduce(
    (acc: Record<string, string | undefined>, varopt: any) => {
      if (
        varopt.option &&
        varopt.value !== null &&
        varopt.value !== undefined
      ) {
        acc[varopt.option.title] = varopt.value
      }
      return acc
    },
    {}
  )
}

const variantInStock = (v?: HttpTypes.StoreProductVariant) =>
  !!v &&
  (!v.manage_inventory ||
    !!v.allow_backorder ||
    (v.inventory_quantity ?? 0) > 0)

// The variant to show first: the one ?v_id= names (product feeds link each
// variant that way), else the first size in stock, preferring M, the most
// bought size for men's shirts. A size is always selected, so the button never
// starts out disabled behind a "choose your size" step.
const PREFERRED_SIZE = "M"
const defaultVariant = (variants: HttpTypes.StoreProductVariant[]) => {
  const bySize = [...variants].sort(
    (a, b) => sizeRank(a.options?.[0]?.value) - sizeRank(b.options?.[0]?.value)
  )
  const inStock = bySize.filter(variantInStock)
  return (
    inStock.find((v) =>
      v.options?.some((o) => o.value?.toUpperCase() === PREFERRED_SIZE)
    ) ??
    inStock[0] ??
    bySize[0]
  )
}

// The four cuts are separate products, so switching from slim to regular fit
// loads a new page. The chosen size is kept in sessionStorage and picked again
// there when it is in stock, so the shopper does not have to choose it twice.
// Storage can throw (private mode, blocked cookies); then it is simply skipped.
const SIZE_KEY = "bf:size"
const readSize = () => {
  try {
    return window.sessionStorage.getItem(SIZE_KEY)
  } catch {
    return null
  }
}
const rememberSize = (value: string) => {
  try {
    window.sessionStorage.setItem(SIZE_KEY, value)
  } catch {}
}

export default function ProductActions({
  product,
  region,
  disabled,
  highlights,
  modelSwitcher,
}: ProductActionsProps) {
  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const showBar = useBarVisibility()
  const countryCode = useParams().countryCode as string
  const router = useRouter()
  const [, startTransition] = useTransition()

  // Preselect a variant on load. Read ?v_id= from window rather than
  // useSearchParams, which would need a Suspense boundary on this statically
  // rendered page.
  useEffect(() => {
    const variants = product.variants ?? []
    if (!variants.length) {
      return
    }
    const variantId = new URLSearchParams(window.location.search).get("v_id")
    const remembered = readSize()
    const variant =
      variants.find((v) => v.id === variantId) ??
      variants.find(
        (v) =>
          variantInStock(v) &&
          !!remembered &&
          v.options?.some((o) => o.value === remembered)
      ) ??
      defaultVariant(variants)
    setOptions(optionsAsKeymap(variant?.options) ?? {})
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (title: string, value: string) => {
    rememberSize(value)
    setOptions((prev) => ({
      ...prev,
      [title]: value,
    }))
  }

  const inStock = useMemo(
    () => variantInStock(selectedVariant),
    [selectedVariant]
  )

  // An option value is available when some in-stock variant has it.
  const isAvailable = (title: string) => (value: string) =>
    (product.variants ?? []).some(
      (v) =>
        variantInStock(v) &&
        v.options?.some((o) => o.option?.title === title && o.value === value)
    )

  // Low stock is shown as it is; a count above a handful says nothing useful.
  const stockQuantity = selectedVariant?.manage_inventory
    ? selectedVariant.inventory_quantity ?? 0
    : null

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)
    setError(null)

    try {
      const result = await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
      })
      if (result?.error) {
        setError(result.error)
        return
      }

      // Belt and braces on top of the scoped cache tag the action revalidates.
      // This was added when the cart was uncached and revalidateTag had nothing
      // to act on, which left the nav badge on the old count after roughly one
      // add in fifteen. The tag now does the work, so this is a second-line
      // guarantee rather than the mechanism.
      startTransition(() => router.refresh())
    } catch (e: any) {
      // Nothing used to catch this. A rejected server action escaped the click
      // handler, so setIsAdding(false) never ran: the button span forever, the
      // cart badge never moved, and the shopper was told nothing at all. A
      // failed add has to be visible.
      setError(
        e?.message ??
          "Toevoegen aan je winkelmand is mislukt. Probeer het opnieuw."
      )
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      {/* The buy box builds up in the order a shopper decides: what it is
          and what it costs, why it is good, which cut, which size, is it
          there, buy. The choices and the button sit in a narrower column so
          they read as one block. */}
      <div className="flex flex-col gap-y-6">
        <ProductPrice product={product} variant={selectedVariant} />

        {highlights}

        <div className="flex flex-col gap-y-5 small:max-w-[440px] pt-6 border-t border-brand-100">
          {modelSwitcher}

          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4">
              {(product.options || []).map((option) => (
                <OptionSelect
                  key={option.id}
                  option={option}
                  current={options[option.title ?? ""]}
                  updateOption={setOptionValue}
                  title={option.title ?? ""}
                  isAvailable={isAvailable(option.title ?? "")}
                  data-testid="product-options"
                  disabled={!!disabled || isAdding}
                />
              ))}
            </div>
          )}

          <StockLine
            variantSelected={!!selectedVariant}
            inStock={inStock}
            quantity={stockQuantity}
          />

          <Button
            ref={showBar.buttonRef}
            onClick={handleAddToCart}
            disabled={!inStock || !selectedVariant || !!disabled || isAdding}
            variant="primary"
            size="large"
            className="w-full h-12 text-base"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant
              ? "Kies je maat"
              : !inStock
              ? "Uitverkocht"
              : "In winkelmand"}
          </Button>
          <ErrorMessage error={error} data-testid="add-product-error-message" />

          <BuyBoxTrust />
        </div>

        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          isAvailable={isAvailable}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          error={error}
          show={showBar.show}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}

/**
 * When the add to cart bar shows. On a phone always, as before. On a desktop
 * only once the buy box's own button has scrolled up out of view: while that
 * button is on screen a second one at the bottom is noise, and the buy box is
 * sticky, so this happens only past the photos, in the description and
 * reviews. Starts hidden on desktop, so it never flashes on page load. Below
 * the fold (a short window) does not count as scrolled past.
 */
const DESKTOP = "(min-width: 1024px)"

const useBarVisibility = () => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  // null until the first effect: the server cannot know the screen width,
  // and guessing "phone" would flash the bar on a desktop while hydrating.
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null)
  const [scrolledPast, setScrolledPast] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP)
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const el = buttonRef.current
    if (!el) {
      return
    }
    // The nav is fixed over the top of the page, so the button counts as gone
    // once it slides under it rather than at the window's edge.
    const observer = new IntersectionObserver(
      ([entry]) =>
        setScrolledPast(
          !entry.isIntersecting && entry.boundingClientRect.top < 0
        ),
      { rootMargin: "-120px 0px 0px 0px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return {
    buttonRef,
    show: isDesktop === false || (isDesktop === true && scrolledPast),
  }
}

const StockLine = ({
  variantSelected,
  inStock,
  quantity,
}: {
  variantSelected: boolean
  inStock: boolean
  quantity: number | null
}) => {
  if (!variantSelected) {
    return null
  }
  if (!inStock) {
    return (
      <p className="text-sm text-brand-800/80" data-testid="stock-line">
        Deze maat is tijdelijk uitverkocht.
      </p>
    )
  }
  return (
    <p
      className="flex items-center gap-x-2 text-sm font-medium text-brand-700"
      data-testid="stock-line"
    >
      <span className="w-2 h-2 rounded-full bg-brand-500" aria-hidden="true" />
      {quantity !== null && quantity <= 3
        ? `Op voorraad, nog ${quantity} in deze maat`
        : "Op voorraad"}
    </p>
  )
}
