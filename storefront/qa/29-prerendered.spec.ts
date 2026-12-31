import { test, expect } from "@playwright/test"
import { addProductToCart, qaEnv, url } from "./helpers"

/**
 * The shop pages are served from Next's cache, not rendered per visitor. One
 * cookies() or searchParams read anywhere in a page or its layout silently
 * undoes that, and nothing looks broken until a burst of visitors arrives.
 *
 * Needs a production build: `next dev` never caches a page.
 */

const cacheOf = (headers: Record<string, string>) => headers["x-nextjs-cache"]

test.describe("prerendered pages", () => {
  test.beforeEach(async ({ request }) => {
    const home = await request.get(url())
    test.skip(
      (await home.text()).includes("/_next/static/chunks/main-app.js"),
      "the storefront runs in dev mode"
    )
  })

  for (const path of [
    "",
    "store",
    "store?page=1",
    "products/t-shirt",
    "products/t-shirt?h=overhemd&utm_source=qa",
    "artikelen",
    "maatgids",
    "shipping",
  ]) {
    test(`/${path} comes from the cache`, async ({ request }) => {
      const response = await request.get(url(path))
      expect(response.status()).toBe(200)
      expect(cacheOf(response.headers())).toMatch(/HIT|STALE/)
    })
  }

  test("the cart is fetched apart and never cached", async ({
    page,
    browser,
  }) => {
    await addProductToCart(page, "t-shirt")

    const own = await page.request.get("/api/cart")
    expect(own.headers()["cache-control"]).toContain("no-store")
    expect((await own.json()).cart.items).toHaveLength(1)

    // Another visitor, right after, gets no trace of it.
    const other = await browser.newContext({ baseURL: qaEnv.baseURL })
    expect(await (await other.request.get("/api/cart")).json()).toEqual({
      cart: null,
    })
    await other.close()
  })

  test("the bag shows the cart again after a reload, without opening", async ({
    page,
  }) => {
    await addProductToCart(page, "t-shirt")
    await page.goto(url())
    await expect(page.getByTestId("nav-cart-link")).toContainText("1")
    await expect(page.getByTestId("nav-cart-dropdown")).toBeHidden()
  })
})
