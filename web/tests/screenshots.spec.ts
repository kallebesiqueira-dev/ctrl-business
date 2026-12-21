import { test } from "@playwright/test";

/* One-off visual capture — not part of the regular suite. */
const OUT = "../screenshots";

test.use({ baseURL: "http://localhost:4455" });

test("capture landing desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/landing-hero.png` });
  await page.locator("#pricing").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800); // let FadeIn animations settle
  await page.screenshot({ path: `${OUT}/landing-pricing.png` });
});

test("capture login", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/login.png` });
});

test("capture landing mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${OUT}/landing-mobile.png` });
});
