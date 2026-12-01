"use client"

import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import Image from "next/image"
import { useRef, useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  productTitle?: string
}

const altFor = (
  image: HttpTypes.StoreProductImage,
  index: number,
  productTitle?: string
) =>
  (image.metadata?.alt as string | undefined) ||
  (productTitle
    ? `${productTitle} – foto ${index + 1}`
    : `Productfoto ${index + 1}`)

/**
 * Phones: one photo at a time, swiped sideways with dots, so the price and
 * the size buttons stay close below. Desktop: the first photo large and the
 * rest in a two-column grid next to the sticky buy box.
 */
const ImageGallery = ({ images, productTitle }: ImageGalleryProps) => {
  const [active, setActive] = useState(0)
  const track = useRef<HTMLDivElement>(null)

  const onScroll = () => {
    const el = track.current
    if (!el) {
      return
    }
    setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  const goTo = (index: number) => {
    const el = track.current
    el?.scrollTo({ left: index * el.clientWidth, behavior: "smooth" })
  }

  if (!images.length) {
    return <div className="aspect-[4/5] w-full rounded-2xl bg-brand-50" />
  }

  return (
    <>
      {/* Phone carousel */}
      <div className="small:hidden -mx-6">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {images.map((image, index) => (
            <div
              key={image.id}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-brand-50"
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  priority={index === 0}
                  alt={altFor(image, index, productTitle)}
                  fill
                  sizes="100vw"
                  className="object-cover object-top"
                />
              )}
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="flex justify-center gap-x-2 pt-3">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Foto ${index + 1} van ${images.length}`}
                className={clx(
                  "h-2 rounded-full transition-all",
                  index === active ? "w-6 bg-brand-700" : "w-2 bg-brand-200"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop grid */}
      <div className="hidden small:grid grid-cols-2 gap-3">
        {images.map((image, index) => (
          <div
            key={image.id}
            id={image.id}
            className={clx(
              "relative w-full overflow-hidden rounded-2xl bg-brand-50",
              index === 0 ? "col-span-2 aspect-[4/5]" : "aspect-[4/5]"
            )}
          >
            {!!image.url && (
              <Image
                src={image.url}
                priority={index <= 1}
                alt={altFor(image, index, productTitle)}
                fill
                sizes={
                  index === 0
                    ? "(max-width: 1280px) 55vw, 700px"
                    : "(max-width: 1280px) 28vw, 350px"
                }
                className="object-cover object-top"
              />
            )}
          </div>
        ))}
      </div>
    </>
  )
}

export default ImageGallery
