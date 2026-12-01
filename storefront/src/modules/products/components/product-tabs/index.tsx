"use client"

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
            component: (
              <p
                className="text-small-regular leading-relaxed whitespace-pre-line py-6 text-brand-900/90"
                data-testid="product-description"
              >
                {product.description}
              </p>
            ),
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

  return (
    <div className="w-full">
      <Accordion type="multiple" defaultValue={[tabs[0]?.label]}>
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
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
    <div className="text-small-regular py-6">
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
    <div className="text-small-regular py-6">
      <div className="grid grid-cols-1 gap-y-6">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">Verzending</span>
            <p className="max-w-sm">
              Nederland € 4,95, België € 5,95. Met track & trace.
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
