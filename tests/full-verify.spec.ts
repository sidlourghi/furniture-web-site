import { test, expect } from "@playwright/test";

function addConsoleTracking(page: any) {
  const errors: string[] = [];
  page.on("pageerror", (err: any) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg: any) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  page.on("response", async (resp: any) => {
    if (resp.status() >= 400) errors.push(`network ${resp.status()}: ${resp.url()}`);
  });
  return () => ({ errors });
}

test("full site audit desktop + mobile — including console/network errors, images, navigation, links", async ({ page }) => {
  const getErrors = addConsoleTracking(page);

  // Desktop
  await page.setViewportSize({ width: 1280, height: 900 });

  // 1. Home
  await page.goto("/");
  await expect(page).toHaveTitle(/Atelier/);
  await expect(page.locator("h1")).toContainText("Engineered serenity");
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();

  // 2. Catalog
  await page.goto("/catalog");
  await expect(page.locator("h1")).toContainText("Living & Dining");
  await expect(page.locator("article.group")).toHaveCount(21);

  // 3. Product card links navigate
  const cardLink = page.locator("article.group a").first();
  await expect(cardLink).toHaveAttribute("href", /\/product\//);
  await cardLink.click();
  await expect(page).toHaveURL(/\/product\//);

  // 4. Product page load + main image + h1
  await page.goto("/product/klint-recline");
  await expect(page.locator("h1")).toContainText("Klint Recline");
  await expect(page.locator("#mainGalleryImg")).toBeVisible();

  // 5. Navigation between pages
  await page.goto("/");
  await page.click("nav a:has-text('Living Room')");
  await expect(page).toHaveURL(/\/catalog/);

  // 6. Mobile viewport
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/catalog");
  await expect(page.locator("article.group")).toHaveCount(21);

  // 7. Screenshot for visual record
  await page.screenshot({ path: "tests/screenshot-verify.png", fullPage: true });

  // 8. Report errors (fail if any actual errors occurred)
  const { errors } = getErrors();
  // Filter to actual problems; ignore harmless warnings
  const realErrors = errors.filter(e => !e.includes("turbopack") && !e.includes("ignored package-lock"));
  expect(realErrors).toEqual([]);
});
