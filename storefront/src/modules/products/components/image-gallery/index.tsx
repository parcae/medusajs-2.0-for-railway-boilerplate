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
    ? `${productTitle}, foto ${index + 1}`
    : `Productfoto ${index + 1}`)

/**
 * One main photo with a strip of thumbnails below it. The main photo is a
 * swipeable track on every screen, so a phone swipes and a desktop clicks a
 * thumbnail or an arrow; both end up on the same index. The photo is capped in
 * width so it no longer dwarfs the buy box next to it.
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
    const next = (index + images.length) % images.length
    el?.scrollTo({ left: next * el.clientWidth, behavior: "smooth" })
    setActive(next)
  }

  if (!images.length) {
    return <div className="aspect-[4/5] w-full rounded-2xl bg-brand-50" />
  }

  const many = images.length > 1

  return (
    <div className="flex flex-col gap-y-3 w-full small:max-w-[520px] small:mx-auto">
      <div className="relative -mx-6 small:mx-0">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar small:rounded-2xl"
        >
          {images.map((image, index) => (
            <div
              key={image.id}
              id={image.id}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-brand-50"
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  priority={index === 0}
                  alt={altFor(image, index, productTitle)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover object-top"
                />
              )}
            </div>
          ))}
        </div>

        {many && (
          <>
            <Arrow dir="prev" onClick={() => goTo(active - 1)} />
            <Arrow dir="next" onClick={() => goTo(active + 1)} />
          </>
        )}
      </div>

      {many && (
        <div className="flex gap-x-2 overflow-x-auto no-scrollbar">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Toon foto ${index + 1} van ${images.length}`}
              aria-current={index === active}
              className={clx(
                "relative aspect-[4/5] w-16 small:w-20 shrink-0 overflow-hidden rounded-lg bg-brand-50 border-2 transition-colors",
                index === active
                  ? "border-brand-700"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const Arrow = ({
  dir,
  onClick,
}: {
  dir: "prev" | "next"
  onClick: () => void
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={dir === "prev" ? "Vorige foto" : "Volgende foto"}
    className={clx(
      "hidden small:flex absolute top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm text-brand-900 hover:bg-white",
      dir === "prev" ? "left-3" : "right-3"
    )}
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={dir === "prev" ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} />
    </svg>
  </button>
)

export default ImageGallery
