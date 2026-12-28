import { HttpTypes } from "@medusajs/types"

import { AdAngle, AdAngleKey } from "./ad-angles"

/**
 * Lead photos that repeat the picture of the ad. Two ads show something no
 * product photo shows (a stack of four shirts, the round neck next to the
 * V-neck), and a visitor who then lands on a single shirt wonders whether this
 * is the page they clicked for.
 *
 * They live here and not among the product's images in the admin, because only
 * visitors from that ad should see them: product images also go to the product
 * feeds, and Merchant Center refuses photos with text on them.
 *
 * Keyed by cut, because the angle stays on when the visitor switches neckline
 * or fit. A cut that is not listed keeps its own photos.
 */

const CLOUDINARY =
  "https://res.cloudinary.com/u9t3eaxv/image/upload/f_auto/q_auto"

export type Cut = `${"ronde-hals" | "v-hals"}-${"regular-fit" | "slim-fit"}`

type LeadPhoto = { path: string; alt: string }

const LEAD_PHOTOS: Partial<
  Record<AdAngleKey, Partial<Record<Cut, LeadPhoto>>>
> = {
  "4-pack": {
    "ronde-hals-regular-fit": {
      path: "v1798476010/bamboofirst/site/angles/vier-shirts-ronde-hals-regular-fit",
      alt: "Vier witte bamboe T-shirts met ronde hals, regular fit",
    },
    "ronde-hals-slim-fit": {
      path: "v1798476012/bamboofirst/site/angles/vier-shirts-ronde-hals-slim-fit",
      alt: "Vier witte bamboe T-shirts met ronde hals, slim fit",
    },
    "v-hals-regular-fit": {
      path: "v1798476014/bamboofirst/site/angles/vier-shirts-v-hals-regular-fit",
      alt: "Vier witte bamboe T-shirts met V-hals, regular fit",
    },
    "v-hals-slim-fit": {
      path: "v1798476015/bamboofirst/site/angles/vier-shirts-v-hals-slim-fit",
      alt: "Vier witte bamboe T-shirts met V-hals, slim fit",
    },
  },
  // V-neck only: on the round neck page this photo would open with a red label
  // on the very shirt that page sells.
  overhemd: {
    "v-hals-regular-fit": {
      path: "v1798476016/bamboofirst/site/angles/hals-vergelijking-regular-fit",
      alt: "Ronde hals naast V-hals: de ronde hals piept boven je boord uit, de V-hals blijft uit beeld",
    },
    "v-hals-slim-fit": {
      path: "v1798476017/bamboofirst/site/angles/hals-vergelijking-slim-fit",
      alt: "Ronde hals naast V-hals: de ronde hals piept boven je boord uit, de V-hals blijft uit beeld",
    },
  },
}

// "V-Hals" + "Regular Fit" in the admin becomes "v-hals-regular-fit".
export const cutOf = (product: HttpTypes.StoreProduct) =>
  [product.metadata?.halsvorm, product.metadata?.pasvorm]
    .map((v) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, "-"))
    .join("-") as Cut

/**
 * The product's photos in the order this ad's visitor should see them. An
 * angle with its own lead photo opens on that one. An angle that sells a
 * feeling leads with a model photo (bamboofirst/model-* in the image library)
 * and the packshot moves to second place.
 */
export const angleImages = (
  product: HttpTypes.StoreProduct,
  angle?: AdAngle
): HttpTypes.StoreProductImage[] => {
  const images = product.images || []

  const photo = angle && LEAD_PHOTOS[angle.key]?.[cutOf(product)]
  if (photo) {
    return [
      {
        id: `angle-${angle.key}`,
        url: `${CLOUDINARY}/${photo.path}.jpg`,
        rank: -1,
        metadata: { alt: photo.alt },
      },
      ...images,
    ]
  }

  if (angle?.leadImage !== "model") {
    return images
  }
  const lead = images.findIndex((i) => /\/model[^/]*\//.test(i.url ?? ""))
  return lead > 0
    ? [images[lead], ...images.filter((_, i) => i !== lead)]
    : images
}
