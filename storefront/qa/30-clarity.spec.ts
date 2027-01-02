import { test, expect } from "@playwright/test"
import { url } from "./helpers"

/**
 * Clarity records visits, so it may load only after the visitor accepts
 * statistics, and never on the password reset page, whose address holds a
 * token. Withdrawing the choice stops it and removes its cookies.
 *
 * Skips itself without NEXT_PUBLIC_CLARITY_ID. Nothing reaches Microsoft,
 * Google or Meta: those requests are answered here.
 */
test.describe("Microsoft Clarity", () => {
  let requested: string[]

  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.NEXT_PUBLIC_CLARITY_ID, "NEXT_PUBLIC_CLARITY_ID is not set")
    requested = []
    await page.route(/clarity\.ms|facebook\.(net|com)|googletagmanager\.com/, (r) => {
      if (r.request().url().includes("clarity.ms")) requested.push(r.request().url())
      return r.fulfill({ contentType: "application/javascript", body: "" })
    })
  })

  test("loads only after accepting, and stops when withdrawn", async ({ page }) => {
    await page.goto(url("privacy"))
    await expect(page.getByTestId("cookie-banner")).toBeVisible()
    await page.waitForTimeout(1_000)
    expect(requested).toEqual([])

    await page.getByTestId("cookie-accept").click()
    await expect.poll(() => requested).toEqual([
      `https://www.clarity.ms/tag/${process.env.NEXT_PUBLIC_CLARITY_ID}`,
    ])
    // The script is stubbed, so its calls are still in the queue.
    const calls = await page.evaluate(() =>
      (window as any).clarity.q.map((args: IArguments) => Array.from(args))
    )
    expect(calls).toEqual([
      ["consentv2", { ad_Storage: "granted", analytics_Storage: "granted" }],
    ])

    await page.evaluate(() => {
      document.cookie = "_clck=test; Path=/"
      document.cookie = "_clsk=test; Path=/"
    })
    requested = []
    await page.getByRole("button", { name: "Cookie-instellingen" }).click()
    const reloaded = page.waitForEvent("load")
    await page.getByTestId("cookie-reject").click()
    await reloaded
    await page.waitForTimeout(1_000)
    expect(requested).toEqual([])
    expect(await page.evaluate(() => document.cookie)).not.toContain("_cl")
  })

  test("stays off when refused", async ({ page }) => {
    await page.goto(url("privacy"))
    await page.getByTestId("cookie-reject").click()
    await page.waitForTimeout(1_000)
    expect(requested).toEqual([])
  })

  test("stays off on the password reset page", async ({ page }) => {
    await page.goto(url("reset-password?token=qa&email=qa@example.com"))
    await page.getByTestId("cookie-accept").click()
    await page.waitForTimeout(1_000)
    expect(requested).toEqual([])
  })
})
