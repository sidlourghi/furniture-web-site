import { test, expect } from "@playwright/test";

test.describe("Phase 4B Admin Orders — protected access", () => {
  test("unauthenticated /admin/orders is blocked (redirects to login)", async ({ page }) => {
    await page.goto("/admin/orders");
    // Should either redirect to login or show auth-required behavior
    await expect(page).toHaveURL(/admin\/login/);
  });
});
