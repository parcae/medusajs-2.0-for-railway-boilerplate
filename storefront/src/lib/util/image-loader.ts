/**
 * next/image loader. Product photos live on Cloudinary; for those it adds a
 * width step to the end of the URL's own transformations, so a phone gets a
 * 400 px file instead of the 1400 px original and `sizes` finally means
 * something. It goes after the existing steps (just before the version) because
 * those may crop by pixel coordinates, which a resize in front would shift.
 *
 * Every other image (the logo in /public, anything still in the bucket) is
 * returned as is, which is what `unoptimized: true` used to do for all of them.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string
  width: number
  quality?: number
}) {
  if (!src.startsWith("https://res.cloudinary.com/")) {
    return src
  }
  const withWidth = src.replace(/\/(v\d+\/)/, `/c_limit,w_${width}/$1`)
  return withWidth === src ? src : withWidth
}
