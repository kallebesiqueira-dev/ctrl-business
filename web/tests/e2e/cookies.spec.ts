import { test, expect } from "@playwright/test";

test("cookie banner appears on first visit and stores reject choice", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Cookie su CTRL Business" });
  await expect(banner).toBeVisible();
  await expect(banner.getByRole("button", { name: "Accetta tutti" })).toBeVisible();
  await expect(banner.getByRole("button", { name: "Rifiuta non essenziali" })).toBeVisible();
  await expect(banner.getByRole("link", { name: "Informativa sui Cookie" })).toHaveAttribute(
    "href",
    "/cookies"
  );

  await banner.getByRole("button", { name: "Rifiuta non essenziali" }).click();
  await expect(banner).toHaveCount(0);

  const stored = await page.evaluate(() => window.localStorage.getItem("ctrl_cookie_consent"));
  expect(stored).toContain('"preferences":false');
  expect(stored).toContain('"analytics":false');

  await page.reload();
  await expect(page.getByRole("region", { name: "Cookie su CTRL Business" })).toHaveCount(0);
});

test("cookie preferences modal can be opened from the banner and footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Personalizza" }).click();
  const modal = page.getByRole("dialog", { name: "Preferenze cookie" });
  await expect(modal).toBeVisible();
  await expect(modal.getByRole("switch", { name: "Cookie tecnici e strettamente necessari" })).toBeDisabled();
  await modal.getByRole("switch", { name: "Cookie di preferenze e funzionalità" }).click();
  await modal.getByRole("button", { name: "Salva preferenze" }).click();
  await expect(modal).toHaveCount(0);

  await page.locator("footer").getByRole("button", { name: "Preferenze Cookie" }).click();
  await expect(page.getByRole("dialog", { name: "Preferenze cookie" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Preferenze cookie" })).toHaveCount(0);
});

test("cookie policy page lists controller, cookies and preference control", async ({ page }) => {
  await page.goto("/cookies");
  await expect(page.getByRole("heading", { level: 1, name: "Informativa sui Cookie" })).toBeVisible();
  await expect(page.getByText("CTRL Agency")).toBeVisible();
  await expect(page.getByRole("link", { name: "https://ctrlagency.dev" })).toHaveAttribute(
    "href",
    "https://ctrlagency.dev"
  );
  await expect(page.getByText("better-auth.session_token")).toBeVisible();
  await expect(page.getByText("ctrl_cookie_consent")).toBeVisible();
  await page.getByRole("button", { name: "Gestisci preferenze cookie" }).click();
  await expect(page.getByRole("dialog", { name: "Preferenze cookie" })).toBeVisible();
});
