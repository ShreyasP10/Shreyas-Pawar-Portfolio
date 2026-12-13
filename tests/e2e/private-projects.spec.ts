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

  test("shows collaborator profile images on projects tab cards", async ({ page }) => {
    await page.goto("/?tab=projects");

    const stryva = page.locator(".card").filter({ hasText: "Stryva" }).first();
    await expect(stryva.locator("img.collaborator__avatar")).toHaveCount(1);
    await expect(stryva).toContainText("Atharva Mahajan");

    const cropiq = page.locator(".card").filter({ hasText: "CropIQ" }).filter({ hasText: "Maaz" }).first();
    await expect(cropiq.locator("img.collaborator__avatar")).toHaveCount(2);
    await expect(cropiq).toContainText("Atharva Mahajan");
    await expect(cropiq).toContainText("Maaz");
  });

  test("shows Stryva as the desktop DSA project", async ({ page }) => {
    await page.goto("/projects/stryva");

    await expect(page.getByRole("heading", { level: 1, name: "Stryva" })).toBeVisible();
    await expect(page.locator(".pp-head__kicker")).toContainText("Desktop");
    await expect(page.getByText(/DSA practice desktop app/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Atharva Mahajan" })).toBeVisible();
    await expect(page.locator(".pp-cover img")).toHaveAttribute("src", /\/projects\/stryva-cover\.png$/);
    await expect(page.locator(".pp-readme-body")).toContainText("Learn DSA by pattern, not by count");
    await expect(page.locator(".pp-readme-body")).toContainText("194");
    await expect(page.locator(".pp-readme-body")).toContainText("Progress snapshot");
  });

  test("shows local readmes for Samp.Chat.In and TactIQ", async ({ page }) => {
    await page.goto("/projects/samp-chat-in");
    await expect(page.locator(".pp-readme-body")).toContainText("Private communication and productivity");
    await expect(page.locator(".pp-readme-body")).toContainText("Core modules");
    await expect(page.locator(".pp-readme-body")).toContainText("Whitelisted access only");

    await page.goto("/projects/tactiq");
    await expect(page.locator(".pp-readme-body")).toContainText("Autonomous B2B Procurement Negotiator");
    await expect(page.locator(".pp-readme-body")).toContainText("Architecture");
    await expect(page.locator(".pp-readme-body")).toContainText("Demo benchmarks");
  });
});
