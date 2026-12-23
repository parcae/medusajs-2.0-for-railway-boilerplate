import { test, expect } from "@playwright/test"
import { qaEnv, url } from "./helpers"

/**
 * Canonical links (src/modules/layout/components/seo-links): every page a
 * search engine may index names its own URL, in its own country and without
 * the query string, exactly once and in the server HTML.
 *
 * Read-only: it creates nothing.
 */

const canonicals = (html: string) =>
  Array.from(html.matchAll(/<link rel="canonical" href="([^"]*)"/g)).map(
    ([, href]) => new URL(href).pathname
  )

test.describe("canonical links", () => {
  test("every page in the sitemap names itself", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text()
    const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map(
      ([, loc]) => new URL(loc).pathname
    )
    expect(paths.length).toBeGreaterThan(0)

    // One page of each kind per country, not the whole catalogue.
    const kinds = new Map<string, string>()
    for (const path of paths) {
      const [, country, section = ""] = path.split("/")
      kinds.set(`${country}/${section}`, path)
    }

    for (const path of Array.from(kinds.values())) {
      const html = await (await request.get(path)).text()
      expect(canonicals(html), path).toEqual([path])
    }
  })

  test("the query string is left out", async ({ request }) => {
    const html = await (
      await request.get(url("store?sortBy=price_asc&utm_source=qa"))
    ).text()
    expect(canonicals(html)).toEqual([url("store")])
  })

  test("a page for one visitor has none", async ({ request }) => {
    const html = await (await request.get(url("cart"))).text()
    expect(canonicals(html)).toEqual([])
  })

  test("www answers with a permanent redirect to the plain host", async ({
    request,
  }) => {
    const base = new URL(qaEnv.baseURL)
    test.skip(base.hostname.startsWith("www."), "the shop itself is on www")

    // Plain http locally, where www.localhost need not resolve, so the name
    // goes in the Host header. A deployed store is asked at its real www.
    const local = base.hostname === "localhost"
    const origin = local ? base.origin : `${base.protocol}//www.${base.host}`
    const headers = local ? { host: `www.${base.host}` } : undefined

    for (const path of [url("store?sortBy=price_asc&utm_source=qa"), "/sitemap.xml"]) {
      const response = await request.get(`${origin}${path}`, {
        headers,
        maxRedirects: 0,
      })
      expect(response.status(), path).toBe(308)
      expect(response.headers()["location"], path).toBe(`${base.origin}${path}`)
    }
  })
})
