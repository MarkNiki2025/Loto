import { expect, test } from "@playwright/test";

test("login form shows client validation errors", async ({ page }) => {
  await page.goto("/uk/login");
  await page.getByRole("button", { name: "Увійти" }).click();
  await expect(page.getByText("Обовʼязкове поле")).toHaveCount(2);
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
});

test("register form validates username and lets user pick a role", async ({ page }) => {
  await page.goto("/en/register");
  await page.getByLabel("Username").fill("a!");
  await page.getByLabel("Password").focus();
  await expect(page.getByText("At least 3 characters")).toBeVisible();

  const seller = page.getByRole("radio", { name: /Buy and sell/ });
  await seller.check({ force: true });
  await expect(seller).toBeChecked();
});

test("auth pages link to each other", async ({ page }) => {
  await page.goto("/en/login");
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/en\/register$/);
});
