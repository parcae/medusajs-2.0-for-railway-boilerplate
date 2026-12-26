import { test, expect } from "@playwright/test"
import { url } from "./helpers"

/**
 * The articles (src/lib/util/articles.ts): the overview leads to each one, and
 * the sitemap lists them. Read-only.
 */
test.describe("articles", () => {
  test("the overview links to an article that opens", async ({ page }) => {
    await page.goto(url("artikelen"))
    await page.locator('main a[href*="/artikelen/"]').first().click()

    await expect(page.getByTestId("article")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)
  })

  test("the sitemap lists the articles", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text()

    expect(sitemap).toMatch(/<loc>[^<]+\/artikelen\/[^<]+<\/loc>/)
  })
})
