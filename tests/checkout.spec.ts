import { test, expect } from "@playwright/test";

test.describe("Checkout minimal flow", () => {
  test("checkout loads with empty bag message", async ({ page }) => {
    await page.goto("/checkout");
    await expect(page.getByRole("heading", { name: /checkout/i })).toBeVisible();
    await expect(page.getByText(/your bag is empty/i)).toBeVisible();
  });
  test("cart link to checkout exists", async ({ page }) => {
    await page.goto("/product/klint-recline");
    await page.locator("#addToBagBtn").click();
    await expect(page).toHaveURL(/\/cart/);
    const link = page.getByRole("link", { name: /proceed to checkout/i });
    await expect(link).toBeVisible({ timeout: 8000 });
    await link.click();
    await expect(page).toHaveURL(/\/checkout/);
  });
});
