// Facts about how the shirts are made, used by the homepage, the product
// pages, the FAQ and /herkomst. Each one is backed by a certificate or by a
// written statement from the manufacturer, and EU rules on sustainability
// claims (in force since 27 September 2026) require that. Change a fact here
// only with the document that supports it.

// EU Textile Regulation 1007/2011: "bamboo" is not a fibre name. Fibre made
// from bamboo pulp must be called viscose, with the raw material in brackets
// at most.
export const COMPOSITION = "67% viscose (uit bamboe), 28% biologisch katoen, 5% elastaan"
// The same, for llms.txt, which is written in English.
export const COMPOSITION_EN = "67% viscose (from bamboo), 28% organic cotton, 5% elastane"

// Checked valid in the OEKO-TEX Label Check on 3 December 2026. The holder is
// Foshan Zhuyuan Textile, the mill that knits our fabric, and the certified
// articles include knitted viscose (bamboo)/cotton/elastane.
export const OEKO_TEX = {
  number: "26.HCN.64427",
  productClass: "I",
  holder: "Foshan Zhuyuan Textile Co., Ltd.",
  url: "https://www.oeko-tex.com/en/detail/?number=26.HCN.64427",
}

// From bamboo to shirt, as the manufacturer stated it in writing (December
// 2026). The fabric mill is also named on its certificates.
export const JOURNEY: { step: string; place: string; text: string }[] = [
  {
    step: "Bamboe",
    place: "Yibin, Sichuan",
    text: "De bamboe groeit in de regio Yibin in de provincie Sichuan. Bamboe groeit snel en loopt na de oogst opnieuw uit uit zijn wortelstelsel, zodat er niet opnieuw geplant hoeft te worden.",
  },
  {
    step: "Vezel",
    place: "China",
    text: "Van de bamboepulp wordt viscosevezel gemaakt. Die wordt gesponnen tot garen, samen met biologisch katoen en een beetje elastaan voor stretch.",
  },
  {
    step: "Stof",
    place: "Foshan, Guangdong",
    text: "Foshan Zhuyuan Textile breit de stof, die daarna wordt geverfd. Deze stof is gecertificeerd volgens OEKO-TEX® STANDARD 100.",
  },
  {
    step: "Shirt",
    place: "Chengdu, Sichuan",
    text: "In Chengdu wordt de stof geknipt en genaaid tot het T-shirt dat jij draagt.",
  },
]
