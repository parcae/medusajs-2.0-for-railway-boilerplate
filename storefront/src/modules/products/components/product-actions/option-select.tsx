import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import React from "react"

import { isSizeOption, sortSizes } from "@lib/util/sizes"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  disabled: boolean
  // A value with no stock in any variant stays clickable (the button then
  // says sold out) but is shown struck through, so it is never a surprise.
  isAvailable?: (value: string) => boolean
  // The buy box has its size table link in the place of the size advice.
  hideHint?: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  isAvailable,
  hideHint,
  "data-testid": dataTestId,
  disabled,
}) => {
  const values = option.values?.map((v) => v.value) ?? []
  const ordered = isSizeOption(title) ? sortSizes(values) : values
  const label = isSizeOption(title) ? "Maat" : title

  return (
    <div className="flex flex-col gap-y-2">
      <div className="flex items-center justify-between text-sm">
        <span>
          <span className="font-semibold">{label}:</span>{" "}
          <span data-testid="selected-option-value">{current ?? "kies"}</span>
        </span>
        {isSizeOption(title) && !hideHint && (
          <span className="text-xs text-brand-800/70">
            Valt normaal: kies je gebruikelijke maat
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
        {ordered.map((v) => {
          const selected = v === current
          const available = isAvailable ? isAvailable(v ?? "") : true
          return (
            <button
              type="button"
              onClick={() => updateOption(option.title ?? "", v ?? "")}
              key={v}
              aria-pressed={selected}
              aria-label={
                available ? `${label} ${v}` : `${label} ${v}, uitverkocht`
              }
              className={clx(
                "h-10 min-w-[3.25rem] px-3 rounded-lg border text-sm transition-colors",
                selected
                  ? "border-brand-700 ring-1 ring-brand-700 bg-brand-50 text-brand-900 font-semibold"
                  : "border-brand-200 bg-white text-brand-900 hover:border-brand-500",
                !available && !selected && "text-brand-900/40 line-through"
              )}
              disabled={disabled}
              data-testid="option-button"
            >
              {v}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OptionSelect
