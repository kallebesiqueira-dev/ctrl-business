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

async function dismissCookies(page: import("@playwright/test").Page) {
  const reject = page.getByRole("button", { name: /Rifiuta non essenziali|Reject non-essential/i });
  if (await reject.isVisible().catch(() => false)) {
    await reject.click();
  }
}

test.describe("help tutorial video", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured database");

  test("opens the walkthrough from the Help widget and Centro Assistenza", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    await dismissCookies(page);

    await page.getByRole("button", { name: /Assistente CTRL IA|CTRL AI Assistant/ }).click();
    await expect(page.getByTestId("support-chat")).toBeVisible();
    await expect(page.getByTestId("support-tutorial")).toBeVisible();
    await page.getByTestId("support-tutorial").click();

    const modal = page.getByTestId("tutorial-video-modal");
    await expect(modal).toBeVisible();
    await expect(page.getByTestId("tutorial-video")).toHaveAttribute(
      "src",
      "/videos/ctrl-business-tutorial-it.mp4"
    );
    await expect(page.getByTestId("tutorial-chapter-home")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);

    await page.goto("/app/help");
    await dismissCookies(page);
    await expect(page.getByTestId("featured-video-tutorial")).toBeVisible();
    await expect(page.getByText(/Video Tutorial · Guida passo dopo passo|Video Tutorial · Step-by-step guide/)).toBeVisible();
    await page.getByTestId("tutorial-chapter-prospecting").click();
    await expect(page.getByTestId("tutorial-chapter-prospecting")).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });
});
