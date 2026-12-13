import { expect, test } from "@playwright/test";

test.describe("Checkerboard Rendering project page", () => {
  test("shows the contribution actions and access section", async ({ page }) => {
    await page.goto("/projects/checkerboard-rendering");

    await expect(page.getByRole("heading", { level: 1, name: "Checkerboard Rendering" })).toBeVisible();
    await expect(page.getByText(/community-driven native ASI graphics modification/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Repository" })).toHaveAttribute(
      "href",
      "https://github.com/ShreyasP10/Checkerboard-Rendering",
    );
    await expect(page.getByRole("link", { name: "Request a test version" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Contribute assets" })).toHaveAttribute("href", "#contribute");
    await expect(page.getByRole("link", { name: "Share an idea" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Contribute assets" })).toBeVisible();
    await expect(page.getByText("Medical V0.2")).toHaveCount(0);

    await page.getByRole("button", { name: /Weapons/ }).click();
    await page.getByRole("button", { name: /Characters/ }).click();
    await expect(page.getByText("2 areas picked")).toBeVisible();

    await page.getByRole("link", { name: "Request access" }).click();
    await expect(page).toHaveURL(/request=1/);
    await expect(page).toHaveURL(/for=Checkerboard-Rendering/);
    await expect(page).toHaveURL(/message=.*Weapons/);
    await expect(page.getByRole("dialog")).toContainText("Weapons");
  });

  test("shows Checkerboard Rendering as currently building on the overview", async ({ page }) => {
    await page.goto("/");
    const now = page.locator("aside.now");
    await expect(now).toContainText("Currently building");
    await expect(now.getByRole("heading", { name: "Checkerboard Rendering" })).toBeVisible();
    await expect(now.getByRole("link", { name: /Open project/ })).toHaveAttribute(
      "href",
      "/projects/checkerboard-rendering",
    );
    await expect(now).toContainText("Currently working on");
    await expect(now.getByRole("link", { name: "TactIQ", exact: true })).toHaveAttribute("href", "/projects/tactiq");
    await expect(now.getByRole("link", { name: "Stryva", exact: true })).toHaveAttribute("href", "/projects/stryva");
  });
});
