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
  });
});
