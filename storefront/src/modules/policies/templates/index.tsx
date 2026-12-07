import { LightBulb } from "@medusajs/icons"
import { Heading, Text } from "@medusajs/ui"

/**
 * Policy pages: /shipping, /returns, /terms and /privacy. Bamboo First's own
 * texts now fill all four, so they pass no `example` and show no banner. The
 * banner and <Placeholder> stay for a page that is still waiting for its text.
 *
 * What follows is the template's original note, still true for such a page.
 *
 * Example content, not legal text, and the page says so, with the same dashed
 * outline and label as the example hero on the homepage. They exist because
 * things link to them before a store owner has written any: the footer, and
 * the UCP checkout, which hands every AI agent a link to each policy (see
 * src/lib/ucp/operations.ts). A dead link there is worse than a page that
 * plainly says it is waiting for its text.
 *
 * What they state as fact is only what this storefront itself does, such as
 * showing delivery prices at checkout. Everything a store decides for itself
 * is a bracketed note saying what belongs there. To write your own, replace
 * the sections in the page files under src/app/[countryCode]/(main)/ and drop
 * the `example` banner from <PolicyPage>.
 */

export const PolicyPage = ({
  title,
  example,
  children,
}: {
  title: string
  /**
   * What the store owner replaces this page with, for the example banner.
   * Leave it out once the page has its real text.
   */
  example?: string
  children: React.ReactNode
}) => (
  <div className="content-container py-12 small:py-16">
    <div
      className="mx-auto flex max-w-2xl flex-col gap-y-6"
      data-testid="policy-page"
    >
      <Heading level="h1" className="text-3xl leading-10 font-normal">
        {title}
      </Heading>
      {example ? (
        <section
          aria-label="Example page"
          className="rounded-lg border-2 border-dashed border-ui-border-strong bg-ui-bg-subtle"
        >
          <div className="flex flex-wrap items-center gap-x-2 border-b-2 border-dashed border-ui-border-strong px-6 py-3">
            <LightBulb className="text-ui-fg-muted shrink-0" />
            <Text
              size="small"
              leading="compact"
              className="text-ui-fg-subtle uppercase tracking-wider"
              data-testid="policy-example-label"
            >
              Example page
            </Text>
            <Text size="small" leading="compact" className="text-ui-fg-muted">
              replace it with {example}
            </Text>
          </div>
          <div className="flex flex-col gap-y-6 px-6 py-6">{children}</div>
        </section>
      ) : (
        <div className="flex flex-col gap-y-8">{children}</div>
      )}
    </div>
  </div>
)

export const PolicySection = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="flex flex-col gap-y-2">
    <Heading level="h2" className="txt-large-plus">
      {title}
    </Heading>
    {/* A div, not <Text>: that renders a <p>, and the real policy texts put
        lists and several paragraphs in a section. */}
    <div className="txt-medium text-ui-fg-subtle flex flex-col gap-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-y-1 [&_a]:underline">
      {children}
    </div>
  </div>
)

/** What the store owner writes here, shown as a bracketed note. */
export const Placeholder = ({ children }: { children: React.ReactNode }) => (
  <span className="italic text-ui-fg-muted">[{children}]</span>
)

/**
 * Who is behind the shop, as a consumer must be able to find it (art. 6:230m
 * BW). Bamboo First is a trade name of Parcae Holding BV, which holds the
 * registration numbers below.
 */
export const COMPANY = {
  tradeName: "Bamboo First",
  legalName: "Parcae Holding BV",
  street: "Graaf van Solmsweg 99E-31",
  postcode: "5221 BM",
  city: "'s-Hertogenbosch",
  email: "hallo@bamboofirst.com",
  kvk: "55861520",
  vat: "NL851888082B01",
} as const

export const CompanyDetails = () => (
  <address className="not-italic">
    {COMPANY.tradeName} (een handelsnaam van {COMPANY.legalName})
    <br />
    {COMPANY.street}
    <br />
    {COMPANY.postcode} {COMPANY.city}
    <br />
    Nederland (geen bezoekadres)
    <br />
    E-mail: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
    <br />
    KvK-nummer: {COMPANY.kvk}
    <br />
    Btw-nummer: {COMPANY.vat}
  </address>
)
