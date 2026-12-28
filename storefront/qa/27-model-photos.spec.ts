import { test, expect, Page } from "@playwright/test"
import { url } from "./helpers"

/**
 * The choice of neckline and fit: photos of the cuts on a phone, two rows of
 * text on a desktop.
 *
 * Read-only: it creates nothing.
 */

const openProduct = async (page: Page, query = "") => {
  await page.goto(url("store"))
  const href = await page
    .locator('a[href*="/products/"]')
    .first()
    .getAttribute("href")
  expect(href, "a product link on the store page").toBeTruthy()
  await page.goto(new URL(href!, page.url()).pathname + query)
  test.skip(
    (await page.getByTestId("model-photos").count()) === 0,
    "the first product has no photos of its cuts"
  )
}

test.describe("model picker", () => {
  test("a phone picks a cut by photo and keeps the ad's angle", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 760 })
    await openProduct(page, "?h=4-pack")
    const photos = page.getByTestId("model-photos")
    const names = await photos.locator("a").allInnerTexts()
    await expect(photos).toBeVisible()
    await expect(photos.locator('[aria-current="true"]')).toHaveCount(1)
    for (const image of await photos.locator("img").all()) {
      await image.scrollIntoViewIfNeeded()
      await expect
        .poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0)
    }

    const from = new URL(page.url()).pathname
    await photos.locator("a").last().click()
    await page.waitForURL((u) => u.pathname !== from)
    expect(page.url()).toContain("?h=4-pack")
    await expect(photos.locator('[aria-current="true"]')).toHaveText(
      names[names.length - 1].replace(/\n/g, "")
    )
  })

  test("a desktop keeps the text buttons", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 800 })
    await openProduct(page)
    await expect(page.getByTestId("model-photos")).toBeHidden()
    await expect(
      page.getByTestId("model-switcher").getByText("Pasvorm")
    ).toBeVisible()
  })
})
