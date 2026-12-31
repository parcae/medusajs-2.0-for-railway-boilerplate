import { Metadata } from "next"
import Image from "next/image"

import { ARTICLES, articlePath } from "@lib/util/articles"
import { getStoreName } from "@lib/util/env"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export { countryParams as generateStaticParams } from "@lib/data/country-params"

export const metadata: Metadata = {
  title: `Artikelen over bamboe T-shirts | ${getStoreName()}`,
  description:
    "Uitleg over bamboe T-shirts: wat de stof is, hoe je ze draagt onder een overhemd of trui en hoe je ze wit houdt.",
}

export default function ArticlesPage() {
  return (
    <div className="content-container py-10 small:py-14">
      <h1 className="text-3xl small:text-4xl font-bold leading-tight">
        Artikelen over bamboe T-shirts
      </h1>
      <p className="mt-3 mb-10 max-w-2xl text-brand-800/80">
        Eerlijke uitleg over de stof, het dragen en het wassen, zodat je weet wat je kiest.
      </p>
      <ul className="grid grid-cols-1 xsmall:grid-cols-2 small:grid-cols-3 gap-6">
        {ARTICLES.map((article) => (
          <li key={article.slug}>
            <LocalizedClientLink
              href={articlePath(article)}
              className="group block h-full rounded-2xl bg-white shadow-sm overflow-hidden"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={article.image.src}
                  alt={article.image.alt}
                  fill
                  sizes="(max-width: 512px) 90vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-2 group-hover:text-brand-700">
                  {article.title}
                </h2>
                <p className="text-sm leading-relaxed text-brand-800/80">
                  {article.description}
                </p>
              </div>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
