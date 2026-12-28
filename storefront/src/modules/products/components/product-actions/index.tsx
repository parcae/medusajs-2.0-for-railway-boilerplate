"use client"

import { ShoppingBag } from "@medusajs/icons"
import { Button } from "@medusajs/ui"
import { isEqual } from "lodash"
import { useParams, useRouter } from "next/navigation"
import React, {
  useEffect,
  useMemo,
  useCallback,
  useState,
  useTransition,
} from "react"

import OptionSelect from "@modules/products/components/product-actions/option-select"
import PackSelect from "./pack-select"
import SizeTable from "../size-table"

import ErrorMessage from "@modules/checkout/components/error-message"
import MobileActions from "./mobile-actions"
import ProductPrice from "../product-price"
import { addToCart } from "@lib/data/cart"
import { announceAdding } from "@lib/util/cart-adding"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { fitOf } from "@lib/util/size-chart"
import { isSizeOption, sizeRank } from "@lib/util/sizes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  DEFAULT_PACK,
  SHIPPING_TO,
  isPackOption,
  optionValue,
  packCount,
  packPrices,
} from "@lib/util/packs"
import BuyBoxTrust from "./buy-box-trust"
import { trackEvent, TrackedItem } from "@lib/util/analytics"
import { CONSENT_EVENT, readConsent } from "@lib/util/consent"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  // Rendered between the price and the size: the benefits and the model
  // switcher, which are server components and so come in from the page.
  highlights?: React.ReactNode
  modelSwitcher?: React.ReactNode
  // The pack to open on, from the ad angle; otherwise DEFAULT_PACK.
  preferredPack?: string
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
// variant that way), else a size in stock, the remembered one or M (the most
// bought size for men's shirts), in the 2-pack. A size and a pack are always
// selected, so the button never starts out disabled behind a "choose" step.
// Without stock for a 2-pack in that size, the single shirt is next.
const PREFERRED_SIZE = "M"
const sizeOf = (v: HttpTypes.StoreProductVariant) =>
  optionValue(v, isSizeOption)
const packOf = (v: HttpTypes.StoreProductVariant) =>
  optionValue(v, isPackOption)

const defaultVariant = (
  variants: HttpTypes.StoreProductVariant[],
  rememberedSize?: string | null,
  preferredPack: string = DEFAULT_PACK
) => {
  const bySize = [...variants].sort(
    (a, b) => sizeRank(sizeOf(a)) - sizeRank(sizeOf(b))
  )
  const inStock = bySize.filter(variantInStock)
  const packRank = (v: HttpTypes.StoreProductVariant) => {
    const pack = packOf(v)
    return !pack ? 0 : pack === preferredPack ? 0 : pack === "1 shirt" ? 1 : 2
  }
  const pick = (size?: string | null) =>
    size
      ? inStock
          .filter((v) => sizeOf(v)?.toUpperCase() === size.toUpperCase())
          .sort((a, b) => packRank(a) - packRank(b))[0]
      : undefined
  return (
    pick(rememberedSize) ??
    pick(PREFERRED_SIZE) ??
    [...inStock].sort((a, b) => packRank(a) - packRank(b))[0] ??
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

// The chosen pack is kept the same way, so switching cut does not put a
// shopper who picked 4 shirts back on 2. Kept per pack the ad named, so a
// pick made earlier never overrules the pack a newly clicked ad promises.
const packKey = (preferredPack?: string) => `bf:pack:${preferredPack ?? ""}`
const readPack = (preferredPack?: string) => {
  try {
    return window.sessionStorage.getItem(packKey(preferredPack))
  } catch {
    return null
  }
}
const rememberPack = (value: string, preferredPack?: string) => {
  try {
    window.sessionStorage.setItem(packKey(preferredPack), value)
  } catch {}
}

export default function ProductActions({
  product,
  region,
  disabled,
  highlights,
  modelSwitcher,
  preferredPack,
}: ProductActionsProps) {
  // An ad that names a pack gets it selected in the server HTML too, so the
  // price never opens on "Vanaf" the single shirt and then jumps. Only what
  // the server can know: the effect below still applies ?v_id= and the size.
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () =>
      preferredPack
        ? optionsAsKeymap(
            defaultVariant(product.variants ?? [], null, preferredPack)?.options
          ) ?? {}
        : {}
  )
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
    const variant =
      variants.find((v) => v.id === variantId) ??
      defaultVariant(
        variants,
        readSize(),
        readPack(preferredPack) ?? preferredPack
      )
    setOptions(optionsAsKeymap(variant?.options) ?? {})
  }, [product.variants, preferredPack])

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
    if (isSizeOption(title)) {
      rememberSize(value)
    }
    if (isPackOption(title)) {
      rememberPack(value, preferredPack)
    }
    setOptions((prev) => ({
      ...prev,
      [title]: value,
    }))
  }

  const inStock = useMemo(
    () => variantInStock(selectedVariant),
    [selectedVariant]
  )

  const trackedItem = (
    variant?: HttpTypes.StoreProductVariant
  ): TrackedItem | null => {
    const price = variant?.calculated_price?.calculated_amount
    if (!variant?.id || price == null) return null
    return {
      id: variant.id,
      name: product.title,
      variant: variant.title ?? undefined,
      price: Number(price),
      quantity: 1,
    }
  }

  // view_item once per product, with the variant the page opened on (the
  // ?v_id= one from a Shopping ad, or the default size). A first visit has no
  // cookie choice yet, so the view also goes out when the visitor says yes on
  // this page; without that nearly every ad click missed its ViewContent.
  const viewed = React.useRef<string | null>(null)
  useEffect(() => {
    const trackView = () => {
      const item = trackedItem(selectedVariant)
      const consent = readConsent()
      if (!item || viewed.current === product.id) return
      if (!consent?.analytics && !consent?.marketing) return
      viewed.current = product.id
      trackEvent("view_item", {
        currency: region.currency_code,
        value: item.price,
        items: [item],
      })
    }
    trackView()
    window.addEventListener(CONSENT_EVENT, trackView)
    return () => window.removeEventListener(CONSENT_EVENT, trackView)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant?.id, product.id])

  // An option value is available when an in-stock variant has it together
  // with the other options chosen now: size M can be in stock as a single
  // shirt and sold out as a 4-pack.
  const isAvailable = (title: string) => (value: string) =>
    (product.variants ?? []).some((v) => {
      if (!variantInStock(v)) {
        return false
      }
      const opts = optionsAsKeymap(v.options) ?? {}
      return (
        opts[title] === value &&
        Object.entries(options).every(
          ([other, chosen]) =>
            other === title || !chosen || opts[other] === chosen
        )
      )
    })

  const packs = useMemo(() => packPrices(product), [product])
  const packOption = product.options?.find((o) => isPackOption(o.title))
  const sizeOption = product.options?.find((o) => isSizeOption(o.title))
  const fit = fitOf(product.handle)

  // Low stock is shown as it is; a count above a handful says nothing useful.
  const stockQuantity = selectedVariant?.manage_inventory
    ? selectedVariant.inventory_quantity ?? 0
    : null

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)
    setError(null)
    announceAdding({
      status: "adding",
      item: {
        variantId: selectedVariant.id,
        title: product.title,
        options: Object.values(options).filter(Boolean).join(" · "),
        price: getProductPrice({ product, variantId: selectedVariant.id })
          .variantPrice?.calculated_price,
        thumbnail: product.thumbnail,
      },
    })

    try {
      const result = await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
      })
      if (result?.error) {
        setError(result.error)
        announceAdding({ status: "failed" })
        return
      }

      const item = trackedItem(selectedVariant)
      if (item) {
        trackEvent("add_to_cart", {
          currency: region.currency_code,
          value: item.price,
          items: [item],
        })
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
      announceAdding({ status: "failed" })
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      {/* The buy box builds up in the order a shopper decides: what it is
          and what it costs, why it is good, which cut, which size, is it
          there, buy. The choices and the button sit in a narrower column so
          they read as one block. On a desktop everything is packed closer, or
          a 13 inch laptop shows the button only after scrolling past the
          photos: keep its lower edge within some 700 pixels of the top. */}
      <div className="flex flex-col gap-y-10 small:gap-y-5">
        <ProductPrice
          product={product}
          variant={selectedVariant}
          count={
            selectedVariant && packOption
              ? packCount(packOf(selectedVariant))
              : undefined
          }
        />

        {/* The line height of the price adds a few pixels of its own above the
            benefits; without this the space above and below them differs. */}
        <div className="-mt-2 small:-mt-1">{highlights}</div>

        <div className="flex flex-col gap-y-5 small:gap-y-3.5 small:max-w-[440px]">
          {modelSwitcher}

          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4 small:gap-y-3.5">
              {packOption && packs.length > 1 && (
                <PackSelect
                  packs={packs}
                  current={options[packOption.title ?? ""]}
                  onSelect={(value) =>
                    setOptionValue(packOption.title ?? "", value)
                  }
                  isAvailable={isAvailable(packOption.title ?? "")}
                  disabled={!!disabled || isAdding}
                />
              )}
              {(product.options || [])
                .filter((option) => option.id !== packOption?.id)
                .map((option) => (
                  <div key={option.id} className="relative">
                    <OptionSelect
                      option={option}
                      current={options[option.title ?? ""]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      isAvailable={isAvailable(option.title ?? "")}
                      data-testid="product-options"
                      disabled={!!disabled || isAdding}
                      hideHint={!!fit}
                    />
                    {/* The link sits on the label's row, at the right, and
                        the table opens under the sizes. */}
                    {fit && option.id === sizeOption?.id && (
                      <details className="text-sm" data-testid="size-chart">
                        <summary className="absolute -top-2 small:top-0.5 right-0 py-2 list-none [&::-webkit-details-marker]:hidden cursor-pointer underline text-brand-700 hover:text-brand-800">
                          Maattabel
                        </summary>
                        <div className="mt-4">
                          <p className="mb-3">
                            Valt normaal: kies je gebruikelijke maat.
                          </p>
                          <SizeTable
                            fit={fit}
                            current={options[sizeOption?.title ?? ""]}
                          />
                          <p className="mt-3 text-xs text-brand-800/80">
                            Gemeten aan het shirt, plat neergelegd.{" "}
                            <LocalizedClientLink
                              href="/maatgids"
                              className="underline text-brand-700 hover:text-brand-800"
                            >
                              Hoe meet je dat?
                            </LocalizedClientLink>
                          </p>
                        </div>
                      </details>
                    )}
                  </div>
                ))}
            </div>
          )}

          <div className="flex flex-col gap-y-2.5 small:gap-y-2 pt-2 small:pt-0.5">
            <StockLine
              variantSelected={!!selectedVariant}
              inStock={inStock}
              quantity={stockQuantity}
              countryCode={countryCode}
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
              {!selectedVariant ? (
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
            <ErrorMessage error={error} data-testid="add-product-error-message" />
          </div>

          <BuyBoxTrust variant={selectedVariant} />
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
  // A callback ref into state, not a ref object read once on mount: the
  // measuring must follow the button itself, also when it is re-created after
  // the first render.
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const buttonRef = useCallback((el: HTMLButtonElement | null) => {
    setButton(el)
  }, [])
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
    const el = button
    if (!el) {
      return
    }
    // A scroll listener rather than an IntersectionObserver: an observer only
    // reports when the button enters or leaves the window, so a jump from far
    // below to the top (Home key, scroll restoration) goes from "above" to
    // "below the fold" without a report and left the bar showing. Measuring on
    // every frame of scrolling cannot miss that. The nav is fixed over the top
    // of the page, so the button counts as gone once it slides under it.
    const NAV_HEIGHT = 120
    let frame = 0
    const measure = () => {
      frame = 0
      setScrolledPast(el.getBoundingClientRect().bottom < NAV_HEIGHT)
    }
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(measure)
      }
    }
    measure()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frame) {
        cancelAnimationFrame(frame)
      }
    }
  }, [button])

  return {
    buttonRef,
    show: isDesktop === false || (isDesktop === true && scrolledPast),
  }
}

const StockLine = ({
  variantSelected,
  inStock,
  quantity,
  countryCode,
}: {
  variantSelected: boolean
  inStock: boolean
  quantity: number | null
  countryCode: string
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
  // The same days /shipping names for this country.
  const days = SHIPPING_TO[countryCode?.toLowerCase()]?.deliveryDays
  return (
    <p
      className="flex items-baseline gap-x-2 text-sm font-medium text-brand-700"
      data-testid="stock-line"
    >
      <span
        className="w-2 h-2 rounded-full bg-brand-500 shrink-0 -translate-y-px"
        aria-hidden="true"
      />
      <span>
        {quantity !== null && quantity <= 3
          ? `Nog ${quantity} op voorraad`
          : "Op voorraad"}
        {days && (
          <span className="font-normal text-brand-800">
            {" · "}levering in {days[0]}-{days[1]} werkdagen
          </span>
        )}
      </span>
    </p>
  )
}
