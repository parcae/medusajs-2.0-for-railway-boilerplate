"use client"

import { clx } from "@medusajs/ui"
import React from "react"

import { PackPrice, money, packLabel } from "@lib/util/packs"

type PackSelectProps = {
  packs: PackPrice[]
  current: string | undefined
  onSelect: (value: string) => void
  isAvailable?: (value: string) => boolean
  disabled?: boolean
}

/**
 * The pack choice, above the size: three tiles with the total and the price
 * per shirt. One quiet tag, "Voordeligst", which is arithmetic. A second one
 * ("Aanbevolen", on the 2-pack) competed with it and pulled visitors of the
 * 4-pack ad away from the pack they came for. No "meest gekozen" until sales
 * say so, and no struck-through "van" price, as there is no price history for
 * one.
 */
const PackSelect: React.FC<PackSelectProps> = ({
  packs,
  current,
  onSelect,
  isAvailable,
  disabled,
}) => {
  const cheapestPerShirt = Math.min(...packs.map((p) => p.perShirt))

  return (
    // On a desktop the label sits next to the tiles, in line with the rows for
    // the cut above it; the ringed tile says which one is chosen.
    <div className="flex flex-col gap-y-2 small:flex-row small:items-center small:gap-x-3">
      <span className="text-sm small:w-[68px] small:shrink-0">
        <span className="font-semibold">
          Aantal<span className="small:hidden">:</span>
        </span>{" "}
        <span className="small:hidden" data-testid="selected-pack">
          {current
            ? packLabel(packs.find((p) => p.value === current)?.count ?? 1)
            : "kies"}
        </span>
      </span>
      <div
        className="grid grid-cols-3 gap-2 small:flex-1"
        role="radiogroup"
        aria-label="Aantal shirts"
        data-testid="pack-options"
      >
        {packs.map((pack) => {
          const selected = pack.value === current
          const available = isAvailable ? isAvailable(pack.value) : true
          const cheapest =
            pack.count > 1 && pack.perShirt === cheapestPerShirt

          return (
            <button
              key={pack.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(pack.value)}
              disabled={disabled}
              data-testid="pack-button"
              className={clx(
                "relative flex flex-col items-center text-center rounded-xl border px-0.5 pt-3.5 pb-2.5 small:pt-2.5 small:pb-1.5 transition-colors cursor-pointer",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50"
                  : "border-brand-300 bg-white shadow-sm hover:border-brand-600 hover:bg-brand-50/60",
                // Only a pack with no stock is dimmed. An unselected tile is
                // a choice on offer, so it keeps full colour: dimming it read
                // as "not available" and did not invite a tap.
                !available && !selected && "opacity-50 cursor-not-allowed"
              )}
            >
              {cheapest && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-brand-400 bg-brand-100 px-2 text-[11px] font-semibold leading-[18px] text-brand-800">
                  Voordeligst
                </span>
              )}
              <span className="text-sm font-semibold">
                {packLabel(pack.count)}
              </span>
              <span className="text-lg font-bold font-display leading-tight">
                {money(pack.amount, pack.currency)}
              </span>
              <span className="mt-0.5 text-[11.5px] leading-snug text-brand-800">
                {pack.count > 1
                  ? `${money(pack.perShirt, pack.currency)} per shirt`
                  : " "}
              </span>
              {!available && (
                <span className="mt-0.5 text-[11px] text-brand-800/70">
                  Uitverkocht
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default PackSelect
