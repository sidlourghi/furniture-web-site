import { test, expect } from "@playwright/test";

test.describe("Catalog Phase 1", () => {
  test("catalog renders, cards clickable, desktop + mobile", async ({ page }) => {
    await page.goto("/catalog");
    await expect(page).toHaveTitle(/Atelier/);
    await expect(page.locator("h1")).toContainText("Living & Dining");

    // Desktop layout
    await page.setViewportSize({ width: 1280, height: 900 });
    const cards = page.locator("article.group");
    await expect(cards).toHaveCount(21);

    // Card links navigate to /product/[slug]
    const firstLink = cards.first().locator("a").first();
    await expect(firstLink).toHaveAttribute("href", /\/product\//);

    // Click first card image
    await firstLink.click();
    await expect(page).toHaveURL(/\/product\//);

    // Mobile layout
    await page.goto("/catalog");
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(cards).toHaveCount(21);
  });
});
