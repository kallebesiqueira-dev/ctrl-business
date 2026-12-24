import { config } from "dotenv";
import { test, expect, type Page } from "@playwright/test";

config({ path: ".env.local" });
config();

const EMAIL = "kallebe.home@example.com";
const PASSWORD = "Password123!";

const ROUTES = [
  "/app",
  "/app/prospecting",
  "/app/leads",
  "/app/messages",
  "/app/email-marketing",
  "/app/calendar",
  "/app/automations",
  "/app/segments",
  "/app/results",
  "/app/settings",
] as const;

async function login(page: Page) {
  await page.goto("/login");
  await page.locator("input#email").fill(EMAIL);
  await page.locator("input#password").fill(PASSWORD);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/app", { timeout: 20_000 });
  // Dismiss the cookie banner so its overlay cannot interfere with the
  // rapid sidebar clicks below.
  const accept = page.getByRole("button", { name: "Accetta tutti" });
  try {
    await accept.waitFor({ state: "visible", timeout: 8_000 });
    await accept.click();
    await accept.waitFor({ state: "hidden", timeout: 4_000 });
  } catch {
    /* banner already dismissed */
  }
}

async function clickNav(page: Page, href: string) {
  await page.locator(`aside nav a[href="${href}"]`).click({ noWaitAfter: true });
}

async function expectSettled(page: Page) {
  const motion = page.locator(".gsap-page-motion");
  await expect(motion).toBeVisible();
  await expect
    .poll(async () => motion.getAttribute("data-motion"), { timeout: 8_000 })
    .toMatch(/settled|entering/);
  await page.waitForTimeout(700);
  const hidden = await motion.evaluate((root) => {
    const nodes = [root, ...Array.from(root.querySelectorAll<HTMLElement>("*"))];
    return nodes
      .filter((node) => {
        if (node.closest(".journey-wire-packet, .snake-ring-trail, .chat-typing")) return false;
        const style = window.getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden") return false;
        if (style.animationName && style.animationName !== "none") return false;
        const rect = node.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return false;
        return Number.parseFloat(style.opacity) < 0.99;
      })
      .slice(0, 8)
      .map((node) => `${node.tagName.toLowerCase()}.${(node.className || "").toString().slice(0, 40)}`);
  });
  expect(hidden, `invisible nodes after settle: ${hidden.join(", ")}`).toEqual([]);
}

test.describe("GSAP section motion", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured database");

  test("rapid sidebar navigation never freezes or leaves invisible content", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "sidebar is desktop-only");
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    await expectSettled(page);

    for (const href of ROUTES) {
      await clickNav(page, href);
    }
    await page.waitForURL("**/app/settings", { timeout: 45_000 });
    await expectSettled(page);

    for (const href of [...ROUTES].reverse()) {
      await clickNav(page, href);
      await page.waitForTimeout(80);
    }
    await page.waitForURL((url) => url.pathname === "/app", { timeout: 45_000 });
    await expectSettled(page);

    await clickNav(page, "/app/leads");
    await clickNav(page, "/app/results");
    await page.waitForURL("**/app/results", { timeout: 45_000 });
    await expectSettled(page);

    await page.goBack();
    await expectSettled(page);

    expect(errors, errors.join("\n")).toEqual([]);
  });
});
