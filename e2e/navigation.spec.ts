import { test, expect } from "@playwright/test";

test.describe("Navigation de base", () => {
  test("la page d'accueil se charge", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Next/i);
  });

  test("la liste des modules en anglais se charge", async ({ page }) => {
    await page.goto("/en/modules");
    await expect(
      page.getByRole("heading", { name: /App Router/i }),
    ).toBeVisible();
  });

  test("la liste des modules en français se charge", async ({ page }) => {
    await page.goto("/fr/modules");
    await expect(
      page.getByRole("heading", { name: /App Router/i }),
    ).toBeVisible();
  });

  test("une page de leçon se charge", async ({ page }) => {
    await page.goto("/en/modules/app-router/app-router-introduction");
    await expect(
      page.getByRole("heading", { name: /App Router/i, level: 1 }),
    ).toBeVisible();
  });

  test("le dashboard se charge", async ({ page }) => {
    await page.goto("/en/dashboard");
    await expect(page.getByText("Dashboard")).toBeVisible();
  });
});
