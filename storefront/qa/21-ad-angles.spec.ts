import { test, expect, Page } from "@playwright/test"
import { url } from "./helpers"

/**
 * Ad angles (src/lib/util/ad-angles.ts): a Meta ad links to a product page
 * with ?h=<angle>, and the middleware serves the cached angle variant under
 * that same URL. Checks that the headline is in the server HTML (no flash
 * after load), that the visitor's URL with its utm tags is kept, that unknown
 * values change nothing, and that search engines are pointed at the plain page.
 *
 * Read-only: it creates nothing.
 */

const firstProductPath = async (page: Page) => {
  await page.goto(url("store"))
  const href = await page
    .locator('a[href*="/products/"]')
    .first()
    .getAttribute("href")
  expect(href, "a product link on the store page").toBeTruthy()
  return new URL(href!, page.url()).pathname
}

test.describe("ad angles", () => {
  test("?h=warm shows the angle headline from the server", async ({
    page,
    request,
  }) => {
    const path = await firstProductPath(page)
    const link = `${path}?h=warm&utm_source=meta&utm_content=warm_v1`

    const html = await (await request.get(link)).text()
    expect(html).toContain('data-angle="warm"')
    expect(html).toMatch(/rel="canonical" href="[^"]*\/products\/[^"?/]+"/)

    await page.goto(link)
    await expect(page.getByTestId("angle-hero")).toBeVisible()
    await expect(page.locator("h1[data-testid=product-title]")).toBeVisible()
    // The rewrite is invisible: the shopper keeps the link from the ad.
    expect(page.url()).toContain("?h=warm")
    expect(page.url()).toContain("utm_content=warm_v1")
  })

  test("?h=4-pack opens on the 4-pack, also in the server HTML", async ({
    page,
    request,
  }) => {
    const path = await firstProductPath(page)
    const link = `${path}?h=4-pack`

    const html = await (await request.get(link)).text()
    test.skip(
      !html.includes('data-testid="angle-pack"'),
      "the first product has no 4-pack"
    )
    expect(html).toContain('data-angle="4-pack"')
    expect(html).not.toContain(">Vanaf</span>")

    await page.goto(link)
    await expect(page.getByTestId("angle-pack")).toContainText("4 shirts voor")
    await expect(
      page.getByRole("radio", { name: /4 shirts/ }).first()
    ).toBeChecked()
  })

  test("the angles for under a shirt and for him open on their pack", async ({
    page,
  }) => {
    const path = await firstProductPath(page)
    for (const [angle, shirts] of [
      ["overhemd", 2],
      ["voor-hem", 4],
    ] as const) {
      await page.goto(`${path}?h=${angle}`)
      await expect(page.getByTestId("angle-hero")).toHaveAttribute(
        "data-angle",
        angle
      )
      if ((await page.getByTestId("angle-pack").count()) === 0) {
        continue
      }
      await expect(page.getByTestId("angle-pack")).toContainText(
        `${shirts} shirts voor`
      )
      await expect(
        page.getByRole("radio", { name: new RegExp(`${shirts} shirts`) }).first()
      ).toBeChecked()
    }
  })

  test("switching neckline or fit keeps the angle and the chosen pack", async ({
    page,
  }) => {
    const path = await firstProductPath(page)
    await page.goto(`${path}?h=4-pack`)
    const other = page.getByTestId("model-switcher").locator("a").first()
    test.skip(
      (await page.getByTestId("angle-pack").count()) === 0 ||
        (await other.count()) === 0,
      "the first product has no 4-pack or no other cuts"
    )
    const pack = (name: RegExp) => page.getByRole("radio", { name }).first()

    await other.click()
    await page.waitForURL((u) => u.pathname !== path)
    expect(page.url()).toContain("?h=4-pack")
    await expect(page.getByTestId("angle-hero")).toBeVisible()
    await expect(pack(/4 shirts/)).toBeChecked()

    // The shopper's own pick outranks the ad's pack on the next cut.
    const second = new URL(page.url()).pathname
    await pack(/2 shirts/).click()
    await page.getByTestId("model-switcher").locator("a").first().click()
    await page.waitForURL((u) => u.pathname !== second)
    await expect(page.getByTestId("angle-hero")).toBeVisible()
    await expect(pack(/2 shirts/)).toBeChecked()
  })

  test("the ad's own photo leads, and only for that ad", async ({ page }) => {
    const path = await firstProductPath(page)
    const lead = page.locator('[data-testid="product-container"] img').first()

    await page.goto(`${path}?h=4-pack`)
    const alt = (await lead.getAttribute("alt")) ?? ""
    test.skip(
      !/^Vier witte/.test(alt),
      "the first product has no neckline and fit this ad has a photo for"
    )
    await expect
      .poll(() => lead.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0)

    // The comparison calls the round neck the wrong pick, so it may lead on
    // the V-neck page only.
    await page.goto(`${path}?h=overhemd`)
    await expect(page.getByTestId("angle-hero")).toBeVisible()
    const comparison = /^Ronde hals naast V-hals/
    if (/V-hals/.test(alt)) {
      await expect(lead).toHaveAttribute("alt", comparison)
    } else {
      await expect(lead).not.toHaveAttribute("alt", comparison)
    }

    await page.goto(path)
    await expect(lead).not.toHaveAttribute("alt", /^Vier witte|^Ronde hals naast/)
  })

  test("an unknown or missing angle shows the plain page", async ({ page }) => {
    const path = await firstProductPath(page)

    await page.goto(`${path}?h=%3Cscript%3E`)
    await expect(page.locator("h1[data-testid=product-title]")).toBeVisible()
    await expect(page.getByTestId("angle-hero")).toHaveCount(0)

    await page.goto(path)
    await expect(page.getByTestId("angle-hero")).toHaveCount(0)
  })
})
