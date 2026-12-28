"use client"

import { useEffect, useState } from "react"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const tabs = [
    ...(product.description
      ? [
          {
            label: "Beschrijving",
            component: <ProductDescription text={product.description} />,
          },
        ]
      : []),
    {
      label: "Productinformatie",
      component: <ProductInfoTab product={product} />,
    },
    {
      label: "Verzending & retour",
      component: <ShippingInfoTab />,
    },
  ]

  // The description opens by itself on a desktop, next to the buy box. On a
  // phone it stays closed: it is long and says what "Waarom bamboe" right below
  // says too. Its text is in the page either way, for search engines.
  const [open, setOpen] = useState<string[]>([])
  const first = tabs[0].label
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setOpen([first])
    }
  }, [first])

  return (
    <div className="w-full">
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
            forceMountContent={i === 0 ? true : undefined}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

// The description is plain text typed in the admin. A paragraph whose first
// line is in capitals ("WAAROM BAMBOE") is a section: that line becomes a
// heading in sentence case. Lines starting with "•" become a list. So the
// copy stays editable in the admin without HTML, and still reads as
// structured text, for shoppers and for search engines.
const isHeading = (line: string) =>
  /^[A-ZÀ-Ý0-9 &,/'-]+$/.test(line.trim()) && /[A-Z]/.test(line)

const sentenceCase = (line: string) => {
  const lower = line.trim().toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

const ProductDescription = ({ text }: { text: string }) => {
  const blocks = text.split(/\n\s*\n/).map((block) => block.split("\n"))

  return (
    <div
      className="flex flex-col gap-y-5 pt-2 pb-6 text-base leading-relaxed text-brand-900/90"
      data-testid="product-description"
    >
      {blocks.map((lines, i) => {
        const heading = isHeading(lines[0]) ? lines[0] : null
        const body = heading ? lines.slice(1) : lines
        const bullets = body.filter((l) => l.trim().startsWith("•"))
        const prose = body.filter((l) => l.trim() && !l.trim().startsWith("•"))

        return (
          <section key={i} className="flex flex-col gap-y-2">
            {heading && (
              <h3 className="text-lg font-bold text-brand-900">
                {sentenceCase(heading)}
              </h3>
            )}
            {prose.map((line, j) => (
              <p key={j}>{line}</p>
            ))}
            {bullets.length > 0 && (
              <ul className="flex flex-col gap-y-2">
                {bullets.map((line, j) => {
                  const item = line.trim().replace(/^•\s*/, "")
                  // "Ultiem zacht: ..." shows the part before the colon bold.
                  const colon = item.indexOf(":")
                  return (
                    <li key={j} className="flex gap-x-2.5">
                      <span className="mt-2.5 w-1.5 h-1.5 shrink-0 rounded-full bg-brand-500" />
                      <span>
                        {colon > 0 && colon < 40 ? (
                          <>
                            <strong className="font-semibold">
                              {item.slice(0, colon)}
                            </strong>
                            {item.slice(colon)}
                          </>
                        ) : (
                          item
                        )}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

// Specs set on the product's metadata in the admin (pasvorm, halsvorm, ...),
// shown with readable labels. Unknown keys are left out.
const SPEC_LABELS: Record<string, string> = {
  pasvorm: "Pasvorm",
  halsvorm: "Halsvorm",
  mouwlengte: "Mouwlengte",
  kleur: "Kleur",
  stof: "Stof",
  met_stretch: "Stretch",
  maatadvies: "Maatadvies",
  wasvoorschrift: "Wasvoorschrift",
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const specs = Object.entries(SPEC_LABELS)
    .map(([key, label]) => [label, product.metadata?.[key]] as const)
    .filter(([, value]) => typeof value === "string" && value)

  return (
    <div className="text-base pt-2 pb-6">
      <dl className="grid grid-cols-1 xsmall:grid-cols-2 gap-x-8 gap-y-4">
        {product.material && (
          <div>
            <dt className="font-semibold">Materiaal</dt>
            <dd>{product.material}</dd>
          </div>
        )}
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd>{value as string}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// Only what the store actually offers: the shipping prices are the ones set
// up in the admin, and 14 days to withdraw is the legal minimum in the EU.
const ShippingInfoTab = () => {
  return (
    <div className="text-base pt-2 pb-6">
      <div className="grid grid-cols-1 gap-y-6">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">Verzending</span>
            <p className="max-w-sm">
              Nederland € 4,95, België € 6,95, gratis vanaf € 50. Met track &
              trace.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Refresh />
          <div>
            <span className="font-semibold">Andere maat nodig?</span>
            <p className="max-w-sm">
              Twijfel je tussen twee maten, kies dan je gebruikelijke maat: het
              shirt valt normaal.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Back />
          <div>
            <span className="font-semibold">14 dagen bedenktijd</span>
            <p className="max-w-sm">
              Niet tevreden? Je kunt je bestelling binnen 14 dagen na ontvangst
              retourneren. Lees hoe op de pagina Retourneren.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
