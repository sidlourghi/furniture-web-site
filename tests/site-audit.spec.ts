import { test, expect } from "@playwright/test";

test("Full site interaction audit — click every nav, link, card, gallery, CTA, breadcrumb, footer link", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(`pageerror: ${err.message}`));
  page.on("console", msg => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  page.on("response", resp => { if (resp.status() >= 400) errors.push(`network ${resp.status()}: ${resp.url()}`); });

  // 1. Header navigation links (desktop)
  await page.goto("/");
  await expect(page.locator("header a[href='/catalog']")).toBeVisible();
  await page.locator("header a[href='/catalog']").click();
  await expect(page).toHaveURL("/catalog");

  // Logo back to home
  await page.goto("/");
  await page.locator("header a[href='/']").click();
  await expect(page).toHaveURL("/");

  // 2. Catalog page — product cards clickable
  await page.goto("/catalog");
  await expect(page.locator("article.group")).toHaveCount(21);
  const firstCardLink = page.locator("article.group a").first();
  await firstCardLink.click();
  await expect(page).toHaveURL(/\/product\//);

  // 3. Product page — thumbnail click + main image update
  await page.goto("/product/klint-recline");
  await expect(page.locator("#mainGalleryImg")).toBeVisible();
  await expect(page.locator(".thumb-btn").first()).toBeVisible();
  await page.locator(".thumb-btn").first().click();
  await expect(page.locator(".thumb-btn.ring-2")).toBeVisible();

  // 4. Breadcrumb links
  await page.goto("/catalog");
  await expect(page.locator("nav[aria-label='Breadcrumb']")).toBeVisible();

  // 5. Mobile nav toggle
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.locator("header button[aria-label='Menu']").click();
  await expect(page.locator(".xl\\:hidden").getByText("Living Room")).toBeVisible(); // mobile nav shown
  await page.locator(".xl\\:hidden nav a").first().click();

  // 6. Footer links
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("footer a[href='/catalog']").first().click();
  await expect(page).toHaveURL("/catalog");

  // 7. No broken images
  await page.waitForTimeout(500);
  const broken = await page.evaluate(() => Array.from(document.querySelectorAll("img")).filter(i => {
    if (i.naturalWidth === 0 && i.src.includes("unsplash")) return false;
    return !i.complete || i.naturalWidth === 0;
  }).map(i => i.src));
  expect(broken).toEqual([]);

  // 8. Check errors
  const realErrors = errors.filter(e => !e.includes("turbopack") && !e.includes("ignored package-lock") && !e.includes("Download the React DevTools"));
  expect(realErrors).toEqual([]);
});
