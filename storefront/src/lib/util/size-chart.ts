// Measurements of the shirts in centimetres, laid flat, from the size chart
// the owner gave the factory (September 2022). The round neck and the V-neck
// of a fit have the same measurements. Change a number only with a newer chart.

export type Fit = "slim" | "regular"

export const CHART_SIZES = ["S", "M", "L", "XL", "XXL"] as const

export const SIZE_CHART: Record<Fit, { label: string; cm: number[] }[]> = {
  slim: [
    { label: "Borstbreedte", cm: [46.5, 49, 51.5, 54, 58] },
    { label: "Lengte", cm: [68.5, 70.5, 72.5, 74.5, 77.5] },
    { label: "Schouderbreedte", cm: [41, 43, 45, 47, 49] },
    { label: "Mouwlengte", cm: [17, 18, 19, 20, 21] },
  ],
  regular: [
    { label: "Borstbreedte", cm: [48, 51, 54, 58, 62] },
    { label: "Lengte", cm: [68.5, 70.5, 72.5, 74.5, 77.5] },
    { label: "Schouderbreedte", cm: [45, 47, 49, 51, 53] },
    { label: "Mouwlengte", cm: [19, 20, 21, 22, 23] },
  ],
}

/** The fit of a product, or null for one this chart says nothing about. */
export const fitOf = (handle?: string | null): Fit | null =>
  handle?.endsWith("-slim-fit")
    ? "slim"
    : handle?.endsWith("-regular-fit")
    ? "regular"
    : null
