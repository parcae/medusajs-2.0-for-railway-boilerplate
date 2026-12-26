import { clx } from "@medusajs/ui"

import { CHART_SIZES, Fit, SIZE_CHART } from "@lib/util/size-chart"

const cm = (value: number) => value.toLocaleString("nl-NL")

/**
 * The measurements of one fit: sizes down the side, so it fits a phone and
 * the buy box without scrolling. `current` marks the size chosen there.
 */
export default function SizeTable({
  fit,
  current,
}: {
  fit: Fit
  current?: string
}) {
  const rows = SIZE_CHART[fit]

  return (
    <table
      className="w-full text-left text-xs xsmall:text-sm"
      data-testid="size-table"
    >
      <caption className="sr-only">
        Maten in centimeters, {fit === "slim" ? "slim fit" : "regular fit"}
      </caption>
      <thead>
        <tr className="border-b border-brand-300 align-bottom">
          <th scope="col" className="py-2 pr-2">
            Maat
          </th>
          {rows.map((row) => (
            <th
              key={row.label}
              scope="col"
              className="py-2 pr-2 font-semibold hyphens-auto"
              lang="nl"
            >
              {row.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {CHART_SIZES.map((size, i) => (
          <tr
            key={size}
            className={clx(
              "border-b border-brand-200",
              size === current?.toUpperCase() && "bg-brand-100 font-semibold"
            )}
          >
            <th scope="row" className="py-2 pl-1 pr-2 font-semibold">
              {size}
            </th>
            {rows.map((row) => (
              <td key={row.label} className="py-2 pr-2">
                {cm(row.cm[i])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
