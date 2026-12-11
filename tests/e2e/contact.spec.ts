import { expect, test } from "@playwright/test";

const VALID_BODY = {
  name: "Shreyas Pawar",
  email: "shreyaspawar1011@gmail.com",
  message: "Hello, this is a valid test message.",
};

test.describe("E2E-08 · contact", () => {
  test("lists email and every public contact profile", async ({ page }) => {
    await page.goto("/?tab=contact");

    await expect(page.getByRole("heading", { level: 1, name: "Get in touch" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Write email" })).toHaveAttribute(
      "href",
      "mailto:shreyaspawar1011@gmail.com",
    );

    await expect(page.getByRole("link", { name: "Open LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/shreyaspawar10/",
    );
    await expect(page.getByRole("link", { name: "Open GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/ShreyasP10",
    );
    await expect(page.getByRole("link", { name: "Open IndieDB" })).toHaveAttribute(
      "href",
      "https://www.indiedb.com/members/shreyaspawar/",
    );
    await expect(page.getByRole("link", { name: "Open X" })).toHaveAttribute(
      "href",
      "https://x.com/ShreyasPawar_",
    );

    await expect(page.getByRole("heading", { name: "PGP public key" })).toBeVisible();
    await expect(
      page.getByText("3658 B0A2 524A 43B1 827D 79B6 F0CD 1900 3400 2F74"),
    ).toBeVisible();
    await expect(page.getByText("F0CD190034002F74")).toBeVisible();
    await expect(page.getByRole("link", { name: "Download .asc" })).toHaveAttribute(
      "href",
      "/shreyas-pawar.asc",
    );
    await page.getByText("Show the key block").click();
    await expect(page.locator(".keyblock")).toContainText("BEGIN PGP PUBLIC KEY BLOCK");

    await page.locator(".reasons__side").getByRole("button", { name: "Start a request" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("sends a request through the contact API without opening a mail app", async ({ page }) => {
    const payloads: Array<Record<string, string>> = [];
    await page.route("**/api/contact", async (route) => {
      payloads.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, message: "Message sent" }),
      });
    });

    await page.goto("/?request=1");
    await page.locator(".rq-message").fill("I would like to discuss a project with you.");
    await page.locator('input[autocomplete="name"]').fill("Test User");
    await page.locator('input[type="email"]').fill("test@example.com");
    await page.getByRole("button", { name: "Send request" }).click();

    await expect(page.getByText("Request sent. I will reply to")).toBeVisible();
    expect(payloads).toHaveLength(1);
    expect(payloads[0]).toMatchObject({
      name: "Test User",
      email: "test@example.com",
    });
    expect(payloads[0].message).toContain("I would like to discuss a project with you.");
  });

  test("accepts a valid payload", async ({ request }) => {
    const res = await request.post("/api/contact", { data: VALID_BODY });
    if (process.env.RESEND_API_KEY) {
      expect([200, 502]).toContain(res.status());
    } else {
      expect(res.status()).toBe(200);
    }
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  test("rejects an invalid payload with 400", async ({ request }) => {
    const res = await request.post("/api/contact", {
      data: { name: "S", email: "bad", message: "short" },
    });
    expect(res.status()).toBe(400);
  });
});
