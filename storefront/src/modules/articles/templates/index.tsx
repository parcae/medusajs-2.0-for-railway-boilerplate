import { Metadata } from "next"
import Image from "next/image"

import { Article, ARTICLES, articleDate, articlePath } from "@lib/util/articles"
import { getBaseURL, getStoreName } from "@lib/util/env"
import { toJsonLd } from "@lib/util/product-structured-data"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const articleMetadata = (article: Article): Metadata => ({
  title: `${article.title} | ${getStoreName()}`,
  description: article.description,
  openGraph: {
    type: "article",
    title: article.title,
    description: article.description,
    images: [article.image.src],
    publishedTime: article.published,
    modifiedTime: article.updated,
  },
})

/**
 * The frame of an article: heading, short answer, text and a way to the shop.
 * The short answer comes first because it is what a search engine or an AI
 * assistant quotes, and what most readers came for.
 */
export default function ArticleTemplate({
  article,
  countryCode,
  answer,
  children,
}: {
  article: Article
  countryCode: string
  answer: string
  children: React.ReactNode
}) {
  const others = ARTICLES.filter((other) => other.slug !== article.slug)
  const organization = {
    "@type": "Organization",
    name: getStoreName(),
    url: getBaseURL(),
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: article.image.src,
    datePublished: article.published,
    dateModified: article.updated,
    inLanguage: "nl",
    mainEntityOfPage: `${getBaseURL()}/${countryCode}${articlePath(article)}`,
    author: organization,
    publisher: organization,
  }

  return (
    <>
      <article data-testid="article">
        <header className="bg-cream">
          <div className="content-container py-12 small:py-16 grid grid-cols-1 small:grid-cols-[3fr_2fr] gap-10 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 mb-2">
                <LocalizedClientLink
                  href="/artikelen"
                  className="hover:text-brand-800"
                >
                  Artikelen
                </LocalizedClientLink>
              </p>
              <h1 className="text-4xl small:text-5xl font-bold leading-[1.1] mb-4">
                {article.title}
              </h1>
              <p className="text-sm text-brand-800/80 mb-6">
                {getStoreName()} ·{" "}
                <time dateTime={article.updated}>
                  {articleDate(article.updated)}
                </time>
              </p>
              <p className="text-lg leading-relaxed">{answer}</p>
            </div>
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-white shadow-sm">
              <Image
                src={article.image.src}
                alt={article.image.alt}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </header>

        <div className="content-container py-12 small:py-16">
          <div className="max-w-2xl leading-relaxed text-brand-800 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-brand-900 [&_h2]:mt-10 [&_h2]:mb-3 [&>h2:first-child]:mt-0 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_li]:mb-1 [&_p_a]:underline [&_p_a]:text-brand-700">
            {children}
          </div>
          {others.length > 0 && (
            <nav
              aria-labelledby="more-articles"
              className="max-w-2xl mt-12 pt-8 border-t border-brand-200"
            >
              <h2 id="more-articles" className="text-xl font-bold mb-4">
                Lees ook
              </h2>
              <ul className="space-y-3">
                {others.map((other) => (
                  <li key={other.slug}>
                    <LocalizedClientLink
                      href={articlePath(other)}
                      className="underline text-brand-700 hover:text-brand-800"
                    >
                      {other.title}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </article>

      <section className="bg-brand-900 text-white">
        <div className="content-container py-12 flex flex-col small:flex-row gap-6 items-start small:items-center justify-between">
          <p className="text-xl font-semibold">Benieuwd hoe het draagt?</p>
          <LocalizedClientLink
            href="/store"
            className="rounded-full bg-brand-400 px-6 py-3 font-semibold text-brand-900 hover:bg-brand-300"
          >
            Shop de T-shirts
          </LocalizedClientLink>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
    </>
  )
}
