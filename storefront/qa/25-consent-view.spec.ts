import { test, expect } from "@playwright/test"
import { url } from "./helpers"

/**
 * A visitor who accepts cookies after the product page has loaded, which is
 * every first visit from an ad, still counts as one ViewContent, and one who
 * refuses never does.
 *
 * The cookie banner only exists with a tracker configured, so this skips
 * itself without NEXT_PUBLIC_META_PIXEL_ID. Nothing reaches Meta or Google:
 * those requests are answered here.
 */
for (const choice of ["accept", "reject"] as const) {
  test(`view event after cookie choice: ${choice}`, async ({ page }) => {
    test.skip(
      !process.env.NEXT_PUBLIC_META_PIXEL_ID,
      "NEXT_PUBLIC_META_PIXEL_ID is not set"
    )
    await page.route(/facebook\.(net|com)|googletagmanager\.com/, (r) =>
      r.fulfill({ contentType: "application/javascript", body: "" })
    )
    const sent: string[] = []
    await page.route("**/api/meta-event", (r) => {
      sent.push(r.request().postDataJSON().event_name)
      return r.fulfill({ status: 204 })
    })

    await page.goto(url("store"))
    const href = await page
      .locator('a[href*="/products/"]')
      .first()
      .getAttribute("href")
    await page.goto(href!)
    await expect(page.getByTestId("cookie-banner")).toBeVisible()
    expect(sent).toEqual([])

    await page.getByTestId(`cookie-${choice}`).click()
    // Another pack is another variant: it must not count as a second view.
    await page.getByTestId("pack-button").first().click()
    // The event waits up to five seconds for the trackers to load.
    await page.waitForTimeout(6_000)
    expect(sent).toEqual(choice === "accept" ? ["ViewContent"] : [])
  })
}
