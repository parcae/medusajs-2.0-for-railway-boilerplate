"use client"

import { clx } from "@medusajs/ui"
import React from "react"

import {
  FREE_SHIPPING_FROM,
  PackPrice,
  money,
  packLabel,
} from "@lib/util/packs"

type PackSelectProps = {
  packs: PackPrice[]
  current: string | undefined
  onSelect: (value: string) => void
  isAvailable?: (value: string) => boolean
  disabled?: boolean
}

/**
 * The pack choice, above the size: three tiles with the total, the price per
 * shirt and what it saves against single shirts. Only true statements on the
 * tags: "Aanbevolen" is our advice, "Voordeligst" is arithmetic, and free
 * shipping follows from the threshold. No "meest gekozen" until sales say so,
 * and no struck-through "van" price, as there is no price history for one.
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
    <div className="flex flex-col gap-y-2">
      <span className="text-sm">
        <span className="font-semibold">Aantal:</span>{" "}
        <span data-testid="selected-pack">
          {current
            ? packLabel(packs.find((p) => p.value === current)?.count ?? 1)
            : "kies"}
        </span>
      </span>
      <div
        className="grid grid-cols-3 gap-2"
        role="radiogroup"
        aria-label="Aantal shirts"
        data-testid="pack-options"
      >
        {packs.map((pack) => {
          const selected = pack.value === current
          const available = isAvailable ? isAvailable(pack.value) : true
          const freeShipping = pack.amount >= FREE_SHIPPING_FROM
          const tag =
            pack.count > 1 && pack.perShirt === cheapestPerShirt
              ? "Voordeligst"
              : pack.value === "2-pack"
              ? "Aanbevolen"
              : null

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
                "relative flex flex-col items-center text-center rounded-xl border px-2 pt-4 pb-3 transition-colors cursor-pointer",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50"
                  : "border-brand-300 bg-white shadow-sm hover:border-brand-600 hover:bg-brand-50/60",
                // Only a pack with no stock is dimmed. An unselected tile is
                // a choice on offer, so it keeps full colour: dimming it read
                // as "not available" and did not invite a tap.
                !available && !selected && "opacity-50 cursor-not-allowed"
              )}
            >
              {/* A radio dot on every tile says "pick one" before the
                  shopper has to guess that the tiles are buttons. */}
              <span
                aria-hidden="true"
                className={clx(
                  "absolute left-2 top-2.5 flex h-4 w-4 items-center justify-center rounded-full border",
                  selected
                    ? "border-brand-700 bg-brand-700"
                    : "border-brand-400 bg-white"
                )}
              >
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              {tag && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  {tag}
                </span>
              )}
              <span className="text-sm font-semibold">
                {packLabel(pack.count)}
              </span>
              <span className="text-lg font-bold font-display leading-tight">
                {money(pack.amount, pack.currency)}
              </span>
              <span className="text-xs text-brand-800">
                {pack.count > 1
                  ? `${money(pack.perShirt, pack.currency)} per shirt`
                  : " "}
              </span>
              {/* The action labels are chips in the brand colour on every tile,
                  selected or not: the saving is the reason to pick a pack, so
                  it is shown at full strength before the pick, not after. */}
              {pack.saving > 0 ? (
                <span className="mt-1.5 inline-flex rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold leading-tight text-brand-800">
                  Bespaar {money(pack.saving, pack.currency)}
                </span>
              ) : (
                <span className="mt-1.5 h-5" aria-hidden="true" />
              )}
              {freeShipping && (
                <span className="mt-1 inline-flex items-center rounded-full border border-brand-400 bg-white px-2 py-0.5 text-[11px] font-semibold leading-tight text-brand-800">
                  Gratis verzending
                </span>
              )}
              {!available && (
                <span className="mt-0.5 text-[11px] text-brand-800/70">
                  Uitverkocht
                </span>
              )}
            </button>
          )
        })}
      </div>
      {packs.some((p) => p.saving > 0) && (
        <p className="text-xs text-brand-800/70">
          Besparing ten opzichte van hetzelfde aantal losse shirts.
        </p>
      )}
    </div>
  )
}

export default PackSelect
