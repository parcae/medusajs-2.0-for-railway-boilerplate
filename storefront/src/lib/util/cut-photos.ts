import { HttpTypes } from "@medusajs/types"

import { Cut, cutOf } from "./angle-images"

/**
 * The small photos of the four cuts in the model picker on a phone. All four
 * shirts are white, so the difference is in how they fall: worn by a model the
 * fit shows, on a packshot this small it hardly does.
 *
 * Each photo is cropped by hand from the model photo of that cut, 4:5, to the
 * shirt itself. The full photos have hand gestures in them that draw the eye
 * away from the shirt at this size, which is why two crops are off centre.
 */
const crop = (x: number, y: number, width: number, photo: string) =>
  `https://res.cloudinary.com/u9t3eaxv/image/upload/c_crop,x_${x},y_${y},w_${width},h_${
    (width * 5) / 4
  }/f_auto/q_auto/${photo}.jpg`

const CUT_PHOTOS: Record<Cut, string> = {
  "ronde-hals-regular-fit": crop(
    208,
    650,
    832,
    "v1796637405/bamboofirst/model-v2/ronde-hals-regular-fit-1"
  ),
  "ronde-hals-slim-fit": crop(
    284,
    590,
    1072,
    "v1796637403/bamboofirst/model-v2/ronde-hals-slim-fit-1"
  ),
  "v-hals-regular-fit": crop(
    330,
    560,
    972,
    "v1796637408/bamboofirst/model-v2/v-hals-regular-fit-1"
  ),
  "v-hals-slim-fit": crop(
    600,
    660,
    852,
    "v1796637402/bamboofirst/model-v2/v-hals-slim-fit-1"
  ),
}

export const cutPhoto = (product: HttpTypes.StoreProduct): string | undefined =>
  CUT_PHOTOS[cutOf(product)]
