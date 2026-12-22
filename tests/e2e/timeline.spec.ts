import { expect, test } from "@playwright/test";

test.describe("E2E-03 · timeline tab", () => {
  test("renders curated entries and filters by status", async ({ page }) => {
    await page.goto("/?tab=timeline");

    await expect(page.getByRole("heading", { level: 1, name: "Timeline" })).toBeVisible();
    await expect(page.getByText("LifeLensIQ Web: extension and dashboard")).toBeVisible();
    await expect(
      page.getByText("Samp.Chat.In private communication platform — December contributions"),
    ).toBeVisible();
    await expect(page.getByText("Stryva DSA desktop app — completed")).toBeVisible();
    await expect(page.getByText("CropIQ mobile app — October to December updates (completed)")).toBeVisible();
    await expect(page.getByText("Open-source contribution: RDR2 Checkerboard Rendering")).toBeVisible();
    await expect(page.locator(".tl-group--now")).toContainText("Real-time PCB defect detection");
    await expect(page.locator(".tl-group--now")).toContainText("Asynchronous Camera Reprojection");
    await expect(page.locator(".tl-group--now")).toContainText("DWT-UNet skull stripping");
    await expect(page.locator(".tl-group--done")).toContainText("Stryva DSA desktop app");
    await expect(page.locator(".tl-group--done")).toContainText("CropIQ mobile app");
    await expect(page.locator(".tl-group--done")).toContainText(
      "LifeLensIQ Web: extension and dashboard",
    );

    await page.getByRole("button", { name: /^In progress/ }).click();
    await expect(page.locator(".tl-group--planned")).toHaveCount(0);
    await expect(page.locator(".tl-group--done")).toHaveCount(0);
    await expect(page.getByText("Open-source contribution: RDR2 Checkerboard Rendering")).toBeVisible();
    await expect(page.getByText("Dec 2026 contributions").first()).toBeVisible();

    await expect(page.locator(".tl-group--now")).toContainText("Asynchronous Camera Reprojection");

    await page.getByRole("button", { name: /^Done/ }).click();
    await expect(page.locator(".tl-group--planned")).toHaveCount(0);
    await expect(page.locator(".tl-group--now")).toHaveCount(0);
    await expect(page.getByText("Kepler-404 thermal super-resolution")).toBeVisible();
    await expect(page.getByText("TactIQ B2B procurement negotiation platform")).toBeVisible();
    await expect(page.getByText("Stryva DSA desktop app — Jan–Mar foundations")).toBeVisible();
    await expect(page.getByText("Stryva DSA desktop app — Jun–Jul practice build")).toBeVisible();
    await expect(
      page.getByText("Samp.Chat.In private communication platform — Jan–Apr foundations"),
    ).toBeVisible();
    await expect(
      page.getByText("Samp.Chat.In private communication platform — Jun–Oct expansion"),
    ).toBeVisible();
    await expect(page.getByText("CropIQ mobile app — Apr–May disease detection build")).toBeVisible();
    await expect(page.getByText("Shreyas Pawar — portfolio (completed)")).toBeVisible();
  });
});
