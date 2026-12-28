import { test, expect } from "@playwright/test"
import { url } from "./helpers"

/**
 * The review score on the product page: the same score out of 5 at the title
 * and above the reviews, without the number of reviews.
 *
 * Read-only: it creates nothing.
 */

test("the review score shows out of 5, without a count", async ({ page }) => {
  await page.goto(url("store"))
  const href = await page
    .locator('a[href*="/products/"]')
    .first()
    .getAttribute("href")
  expect(href, "a product link on the store page").toBeTruthy()
  await page.goto(new URL(href!, page.url()).pathname)

  const line = page.locator('a[href="#reviews"]').first()
  test.skip((await line.count()) === 0, "the shop has no reviews yet")
  await expect(line).toHaveText(/^\d,\d \/ 5$/)
  await expect(page.locator("#reviews")).toContainText(await line.innerText())
  await expect(page.getByText(/\d+ reviews/)).toHaveCount(0)
})
