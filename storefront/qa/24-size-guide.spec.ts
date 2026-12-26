import { test, expect } from "@playwright/test"
import { url } from "./helpers"

/**
 * The size guide (src/lib/util/size-chart.ts): its own page and the table in
 * the buy box, which must show the fit of that product. Read-only.
 */
test.describe("size guide", () => {
  test("the page shows a table for each fit", async ({ page }) => {
    await page.goto(url("maatgids"))

    await expect(page.getByTestId("size-table")).toHaveCount(2)
  })

  test("a product page opens the table of its own fit", async ({ page }) => {
    const handle = "bamboe-t-shirt-heren-v-hals-slim-fit"
    const response = await page.goto(url(`products/${handle}`))
    test.skip(response?.status() === 404, `this store has no ${handle}`)

    const chart = page.getByTestId("size-chart")
    await chart.locator("summary").click()

    await expect(chart.locator("caption")).toContainText("slim fit")
    await expect(chart.getByRole("link")).toHaveAttribute("href", /\/maatgids$/)
  })
})
