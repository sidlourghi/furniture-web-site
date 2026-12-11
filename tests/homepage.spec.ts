import { test, expect } from "@playwright/test";

test.describe("Homepage — desktop (1280×900) and mobile (375×667)", () => {
  for (const { name, viewport } of [
    { name: "desktop", viewport: { width: 1280, height: 900 } },
    { name: "mobile", viewport: { width: 375, height: 667 } },
  ]) {
    test(`${name}: render, header, hero visible, navigation works`, async ({ page }) => {
      await page.setViewportSize(viewport);

      // 1. Load
      await page.goto("/");
      await expect(page).toHaveTitle(/Atelier/);

      // 2. Header / navigation visible
      const header = page.locator("header");
      await expect(header).toBeVisible();

      // 3. Logo text visible
      await expect(page.locator("header span:has-text('Atelier')")).toBeVisible();

      // 4. Hero section present
      const hero = page.locator("section");
      await expect(hero.first()).toBeVisible();

      // 5. Announcement bar text visible (Series 04)
      await expect(page.locator("text=Series 04 — Autumn Exhibition")).toBeVisible();

      // 6. Hero headline visible
      await expect(page.locator("h1")).toContainText("Engineered serenity");

      // 7. Mobile hamburger if viewport narrow
      if (viewport.width < 768) {
        await expect(page.locator("button[aria-label='Menu']")).toBeVisible();
        await page.locator("button[aria-label='Menu']").click();
        await expect(page.locator("nav:visible").first()).toBeVisible();
        await page.locator("button[aria-label='Menu']").click();
      } else {
        // Desktop nav links visible
        await expect(page.locator("nav:visible").first()).toBeVisible();
        await expect(page.locator("nav a:has-text('Living Room')")).toBeVisible();
      }

      // 8. Footer visible
      await expect(page.locator("footer")).toBeVisible();

      // 9. Screenshot for visual confirmation
      await page.screenshot({ path: `tests/screenshot-${name}.png`, fullPage: true });
    });
  }
});
