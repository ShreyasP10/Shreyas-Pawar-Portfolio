import { expect, test } from "@playwright/test";

test.describe("E2E-03 · timeline tab", () => {
  test("renders curated entries and filters by status", async ({ page }) => {
    await page.goto("/?tab=timeline");

    await expect(page.getByRole("heading", { level: 1, name: "Timeline" })).toBeVisible();
    await expect(page.getByText("LifeLensIQ Web: extension and dashboard")).toBeVisible();
    await expect(page.getByText("Samp.Chat.In private communication platform")).toBeVisible();
    await expect(page.getByText("DSA practice and visualization software")).toBeVisible();
    await expect(page.getByText("CropIQ crop disease detection Android app")).toBeVisible();
    await expect(page.getByText("TactIQ B2B procurement negotiation platform")).toBeVisible();
    await expect(page.getByText("Open-source contribution: RDR2 Checkerboard Rendering")).toBeVisible();
    await expect(page.locator(".tl-group--now")).toContainText(
      "Open-source contribution: RDR2 Checkerboard Rendering",
    );
    await expect(page.locator(".tl-group--done")).toContainText(
      "LifeLensIQ Web: extension and dashboard",
    );

    await page.getByRole("button", { name: /^In progress/ }).click();
    await expect(page.locator(".tl-group--planned")).toHaveCount(0);
    await expect(page.locator(".tl-group--done")).toHaveCount(0);
    await expect(page.getByText("Open-source contribution: RDR2 Checkerboard Rendering")).toBeVisible();

    await page.getByRole("button", { name: /^Done/ }).click();
    await expect(page.locator(".tl-group--planned")).toHaveCount(0);
    await expect(page.locator(".tl-group--now")).toHaveCount(0);
    await expect(page.getByText("Kepler-404 thermal super-resolution")).toBeVisible();
  });
});
