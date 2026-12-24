import { test, expect } from "@playwright/test";

/*
  Public-page smoke suite — runs without a database.
  Covers: landing (IT default), i18n switch, pricing, auth pages,
  app-route protection, security headers.
*/

test("landing renders in Italian with hero, pricing and CTRL Agency footer", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1 })
  ).toContainText("Trova nuovi clienti");
  await expect(page.locator("#pricing")).toContainText("€27");
  await expect(page.locator("#pricing")).toContainText("€47");
  await expect(page.locator("footer")).toContainText("Accedi");
  await expect(page.locator("footer")).toContainText("Termini");
  await expect(page.locator("footer")).toContainText("Privacy");
  await expect(page.locator("footer")).toContainText("Cookie Policy");
  await expect(page.locator("footer")).toContainText("Preferenze Cookie");
  await expect(page.locator("footer")).toContainText("vendite@ctrlagency.dev");
  await expect(page.locator("footer")).toContainText(
    "© 2027 CTRL® Business. Tutti i diritti riservati."
  );
  const agencyCredit = page.getByRole("link", { name: "By CTRL Agency" });
  await expect(agencyCredit).toHaveAttribute("href", "https://ctrlagency.dev");
  await expect(agencyCredit).toHaveAttribute("target", "_blank");
  await expect(agencyCredit).toHaveAttribute("rel", "noopener noreferrer");
});

test("language switcher changes the landing to English", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Apri menu" });
  const english = page.getByRole("button", { name: "EN", exact: true });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole("dialog", { name: "Apri menu" })).toBeVisible();
  }
  await english.filter({ visible: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Find new clients",
    { timeout: 10_000 }
  );
});

test("FAQ accordion expands on click", async ({ page }) => {
  await page.goto("/");
  const secondQuestion = page.locator("#faq button").nth(1);
  await secondQuestion.scrollIntoViewIfNeeded();
  await secondQuestion.click();
  await expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
});

test("login page shows the form with Google option", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /Accedi al tuo account/ })).toBeVisible();
  await expect(page.locator("input#email")).toBeVisible();
  await expect(page.locator("input#password")).toBeVisible();
  await expect(page.getByRole("button", { name: /Google/ })).toBeVisible();
});

test("register page links back to login", async ({ page }) => {
  await page.goto("/register");
  await expect(
    page.getByRole("heading", { name: /Crea il tuo account/ })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Accedi" })).toBeVisible();
});

test("unauthenticated /app redirects to login", async ({ page }) => {
  // The session check needs the database; without one the route errors
  // before the auth guard can redirect.
  test.skip(!process.env.DATABASE_URL, "requires a configured database");
  await page.goto("/app");
  await page.waitForURL("**/login");
  expect(page.url()).toContain("/login");
});

test("platform tutorial video is served as a static asset", async ({ request }) => {
  const res = await request.get("/videos/ctrl-business-tutorial-it.mp4");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"] ?? "").toMatch(/video\/mp4|application\/octet-stream/);
  expect((await res.body()).byteLength).toBeGreaterThan(1_000_000);
});

test("security headers are present", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("unsubscribe endpoint rejects forged links", async ({ request }) => {
  const res = await request.get("/api/unsubscribe?r=fake&s=deadbeef");
  expect(res.status()).toBe(400);
});
