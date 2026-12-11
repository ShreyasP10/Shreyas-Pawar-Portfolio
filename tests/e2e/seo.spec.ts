import { expect, test } from "@playwright/test";

test.describe("E2E-06 SEO and discovery", () => {
  test("serves preview metadata, icons, manifest, robots and sitemap", async ({ page, request }) => {
    await page.goto("/");

    await expect(page).toHaveTitle("Shreyas Pawar | AI, Geospatial & Full-Stack Developer");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/og-image\.png$/,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('link[rel="icon"]')).not.toHaveCount(0);

    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
    expect(manifestHref).toBeTruthy();

    const manifest = await request.get(manifestHref!);
    expect(manifest.ok()).toBe(true);
    expect(await manifest.text()).toContain("/icon-maskable-512.png");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const urls = await sitemap.text();
    expect(urls).toContain("/projects/tactiq");
    expect(urls).toContain("/projects/cropiq");
    expect(urls).toContain("/projects/stryva");
    expect(urls).toContain("/projects/samp-chat-in");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain("Sitemap:");
  });
});
