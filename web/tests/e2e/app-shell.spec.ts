import { config } from "dotenv";
import { test, expect } from "@playwright/test";

config({ path: ".env.local" });
config();

const EMAIL = "kallebe.home@example.com";
const PASSWORD = "Password123!";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.locator("input#email").fill(EMAIL);
  await page.locator("input#password").fill(PASSWORD);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/app", { timeout: 20_000 });
}

async function acceptPreferenceCookies(page: import("@playwright/test").Page) {
  // The banner mounts after hydration — wait for it instead of a
  // fire-and-forget isVisible(), otherwise consent is never given and
  // preference persistence (localStorage) stays disabled by design.
  const accept = page.getByRole("button", { name: "Accetta tutti" });
  try {
    await accept.waitFor({ state: "visible", timeout: 8_000 });
    await accept.click();
    await accept.waitFor({ state: "hidden", timeout: 4_000 });
  } catch {
    /* banner already dismissed in this storage state */
  }
}

test.describe("shared dashboard shell", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured database");

  test("sidebar collapse persists across dashboard routes", async ({ page }) => {
    // Ten full page loads: generous budget for dev-server compiles.
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    await acceptPreferenceCookies(page);

    const collapse = page.getByTestId("sidebar-collapse");
    await expect(collapse).toBeVisible();
    await collapse.click();
    const sidebar = page.locator("aside").first();
    await expect(sidebar).toHaveCSS("width", "84px");

    for (const path of [
      "/app/prospecting",
      "/app/leads",
      "/app/messages",
      "/app/email-marketing",
      "/app/calendar",
      "/app/automations",
      "/app/segments",
      "/app/results",
      "/app/settings",
    ]) {
      await page.goto(path);
      await expect(page.getByTestId("sidebar-collapse")).toBeVisible();
      await expect(page.locator("aside").first()).toHaveCSS("width", "84px");
    }

    await page.getByTestId("sidebar-collapse").click();
    await expect(page.locator("aside").first()).toHaveCSS("width", "248px");
  });
});
