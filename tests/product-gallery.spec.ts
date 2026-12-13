import { test, expect } from "@playwright/test";

test("product thumbnail gallery — click, state, responsive, images, no errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(`pageerror: ${err.message}`));
  page.on("console", msg => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  page.on("response", resp => { if (resp.status() >= 400) errors.push(`network ${resp.status()}: ${resp.url()}`); });

  await page.goto("/product/klint-recline");

  // Load verification
  await expect(page.locator("h1")).toContainText("Klint Recline");
  await expect(page.locator("#mainGalleryImg")).toBeVisible();

  // Thumbnail strip — klint-recline has a 3-photo gallery
  const thumbs = page.locator(".thumb-btn");
  await expect(thumbs).toHaveCount(3);

  // Click thumbnail and verify state change
  await thumbs.first().click();
  await expect(page.locator(".thumb-btn.ring-2")).toBeVisible();

  // No broken images (all photos are hosted in Supabase Storage, not hotlinked)
  await page.waitForTimeout(800);
  const broken = await page.evaluate(() => Array.from(document.querySelectorAll("img")).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src));
  expect(broken).toEqual([]);

  // Mobile responsive
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.locator("#mainGalleryImg")).toBeVisible();
  await expect(page.locator(".thumb-btn").first()).toBeVisible();

  // No errors
  const realErrors = errors.filter(e => !e.includes("turbopack") && !e.includes("ignored package-lock"));
  expect(realErrors).toEqual([]);

  await page.screenshot({ path: "tests/screenshot-product-gallery.png", fullPage: true });
});
