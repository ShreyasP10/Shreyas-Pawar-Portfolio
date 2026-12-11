import { expect, test } from "@playwright/test";

test.describe("E2E-05 private project pages", () => {
  test("shows TactIQ collaborators and repository link", async ({ page }) => {
    await page.goto("/projects/tactiq");

    await expect(page.getByRole("heading", { level: 1, name: "TactIQ" })).toBeVisible();
    await expect(page.getByText("Collaborators")).toBeVisible();
    await expect(page.getByRole("link", { name: "Atharva Mahajan" })).toHaveAttribute(
      "href",
      "https://github.com/mahajanatharva1042",
    );
    await expect(page.getByRole("link", { name: "Maaz" })).toHaveAttribute(
      "href",
      "https://github.com/The-Deep-99",
    );
    await expect(page.getByRole("link", { name: "Repository" })).toHaveAttribute(
      "href",
      "https://github.com/The-Deep-99/TactIQ",
    );
    await expect(page.locator('a[href="https://github.com/mahajanatharva1042"] img')).toHaveCount(1);
    await expect(page.locator('a[href="https://github.com/The-Deep-99"] img')).toHaveCount(1);
  });

  test("shows CropIQ collaborators Atharva and Maaz with profile images", async ({ page }) => {
    await page.goto("/projects/cropiq");

    await expect(page.getByRole("heading", { level: 1, name: "CropIQ" })).toBeVisible();
    await expect(page.locator(".pp-head__kicker")).toContainText("Mobile");
    await expect(page.getByRole("link", { name: "Atharva Mahajan" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Maaz" })).toBeVisible();
    await expect(page.locator('a[href="https://github.com/The-Deep-99"] img')).toHaveCount(1);
  });

  test("shows Stryva as the desktop DSA project", async ({ page }) => {
    await page.goto("/projects/stryva");

    await expect(page.getByRole("heading", { level: 1, name: "Stryva" })).toBeVisible();
    await expect(page.locator(".pp-head__kicker")).toContainText("Desktop");
    await expect(page.getByText(/DSA practice desktop app/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Atharva Mahajan" })).toBeVisible();
  });
});
