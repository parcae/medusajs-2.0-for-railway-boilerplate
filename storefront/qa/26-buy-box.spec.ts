import { test, expect, Page } from "@playwright/test"
import { url } from "./helpers"

/**
 * The buy box on the product page: the price says for how many shirts it is,
 * the shipping line under the button follows the chosen pack, and a phone
 * leaves out what is said twice.
 *
 * Read-only: it creates nothing.
 */

const openProduct = async (page: Page) => {
  await page.goto(url("store"))
  const href = await page
    .locator('a[href*="/products/"]')
    .first()
    .getAttribute("href")
  expect(href, "a product link on the store page").toBeTruthy()
  await page.goto(new URL(href!, page.url()).pathname)
  test.skip(
    (await page.getByTestId("pack-button").count()) < 3,
    "the first product has no packs of 1, 2 and 4 shirts"
  )
}

test.describe("buy box", () => {
  test("price and shipping follow the chosen pack", async ({ page }) => {
    await openProduct(page)
    const count = page.getByTestId("price-count")
    const box = page.getByTestId("product-container")

    // The shop default, preselected.
    await expect(count).toHaveText("voor 2 shirts")
    await expect(box.getByText(/^Verzending €\s\d/)).toBeVisible()

    await page.getByRole("radio", { name: /4 shirts/ }).first().click()
    await expect(count).toHaveText("voor 4 shirts")
    await expect(box.getByText("Gratis verzending", { exact: true })).toBeVisible()
    await expect(box.getByText(/^Verzending €\s\d/)).toHaveCount(0)

    await page.getByRole("radio", { name: /1 shirt/ }).first().click()
    await expect(count).toHaveText("voor 1 shirt")
  })

  test("the stock line names the delivery time", async ({ page }) => {
    await openProduct(page)
    const line = page.getByTestId("stock-line")
    test.skip(
      !/voorraad/.test((await line.textContent()) ?? ""),
      "the preselected size is sold out"
    )
    await expect(line).toContainText(/levering in \d-\d werkdagen/)
  })

  test("the size table opens from the link next to the size", async ({
    page,
  }) => {
    await openProduct(page)
    const chart = page.getByTestId("size-chart")
    test.skip((await chart.count()) === 0, "the first product has no size table")

    await expect(page.getByTestId("size-table")).toBeHidden()
    await chart.getByText("Maattabel").click()
    await expect(page.getByTestId("size-table")).toBeVisible()
  })

  test("a phone keeps the description closed and skips the repeats", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 760 })
    await openProduct(page)
    const description = page.getByTestId("product-description")

    // Closed, but in the page for search engines.
    await expect(description).toBeAttached()
    await expect(description).toBeHidden()
    await expect(page.getByTestId("related-products-container")).toBeHidden()
    await expect(page.locator("#waarom-bamboe")).toBeVisible()

    await page.getByRole("button", { name: "Beschrijving" }).click()
    await expect(description).toBeVisible()
  })

  test("the bar's buttons keep their width whatever the size", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 760 })
    await openProduct(page)
    const sizes = page
      .getByTestId("product-container")
      .getByTestId("option-button")
      .filter({ hasText: /^(S|M|L|XL|XXL)$/ })
    await expect(sizes.first()).toBeVisible()
    const widths = new Set<number>()
    for (const pack of [/1 shirt/, /4 shirts/]) {
      await page.getByRole("radio", { name: pack }).first().click()
      for (const size of await sizes.all()) {
        await size.click()
        await expect(page.getByTestId("mobile-actions-button")).toContainText(
          `${await size.innerText()} ·`
        )
        const box = await page.getByTestId("mobile-cart-button").boundingBox()
        widths.add(Math.round(box!.width))
      }
    }
    expect([...widths]).toHaveLength(1)
  })

  test("a desktop opens the description by itself", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 800 })
    await openProduct(page)
    await expect(page.getByTestId("product-description")).toBeVisible()
    await expect(page.getByTestId("related-products-container")).toBeVisible()
  })

  // A 13 inch MacBook with the Dock and a bookmarks bar leaves about 700
  // pixels for the page.
  test("a 13 inch laptop shows the button without scrolling", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 700 })
    await openProduct(page)
    await expect(page.getByTestId("add-product-button").first()).toBeInViewport({
      ratio: 1,
    })
  })
})
