import { expect, test } from "@playwright/test";

test("redirects root to the catalog in default locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/uk\/lots$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
});

test("renders english catalog", async ({ page }) => {
  await page.goto("/en/lots");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).first()).toBeVisible();
});

test("catalog filters are stored in the url", async ({ page }) => {
  await page.goto("/uk/lots");
  await page.getByLabel("Сортування").selectOption("newest");
  await expect(page).toHaveURL(/sort=newest/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Нові лоти");
});
