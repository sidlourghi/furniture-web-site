import { test, expect } from "@playwright/test";
import { buildWhatsAppMessage, getWhatsAppUrl } from "../src/lib/whatsapp";

test.describe("Phase 3B WhatsApp Ordering Flow", () => {
  test("complete end-to-end flow: product -> cart -> checkout -> submit -> whatsapp link verification", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`console.error: ${msg.text()}`);
    });

    // 1. Visit product page and add to bag
    await page.goto("/product/klint-recline");
    await expect(page.locator("h1")).toContainText("Klint Recline");

    // Click Add to Bag
    await page.locator("#addToBagBtn").click();

    // 2. Navigates to /cart and shows item
    await expect(page).toHaveURL(/\/cart/);
    await expect(page.locator("h1")).toContainText("Your Bag");
    await expect(page.locator("article")).toHaveCount(1);
    await expect(page.getByText("Klint Recline Lounge & Ottoman")).toBeVisible();

    // 3. Click Proceed to Checkout
    const checkoutBtn = page.getByRole("link", { name: /proceed to checkout/i });
    await expect(checkoutBtn).toBeVisible();
    await checkoutBtn.click();

    // 4. On /checkout page, fill in real order form
    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.locator("h1")).toContainText("Checkout");

    await page.fill("#name", "Karim Benali");
    await page.fill("#phone", "+213551234567");
    await page.selectOption("#wilaya", "16 - Alger");
    await page.fill("#address", "14 Rue Didouche Mourad");
    await page.fill("#notes", "Delivery after 2pm please");

    // 5. Submit the order (creates Supabase order)
    const submitBtn = page.getByRole("button", { name: /confirm order/i });
    await submitBtn.click();

    // 6. Verify confirmation page
    await expect(page.getByRole("heading", { name: "Order Confirmed" })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Karim Benali").first()).toBeVisible();
    await expect(page.getByText("+213551234567").first()).toBeVisible();
    await expect(page.getByText("14 Rue Didouche Mourad")).toBeVisible();
    await expect(page.getByText("Alger").first()).toBeVisible();

    // 7. Verify confirmation page does NOT claim payment was completed
    await expect(page.getByText(/no payment has been processed online/i)).toBeVisible();
    await expect(page.getByText(/not payment confirmation/i)).toBeVisible();

    // 8. Verify WhatsApp button exists with correct wa.me URL
    const whatsappBtn = page.locator("#whatsappOrderBtn");
    await expect(whatsappBtn).toBeVisible();
    const href = await whatsappBtn.getAttribute("href");
    expect(href).toBeTruthy();
    expect(href).toContain("https://wa.me/213550000000?text=");

    // Verify URL-encoded order details in the WhatsApp href
    const decodedUrl = decodeURIComponent(href || "");
    expect(decodedUrl).toContain("Order: AT-");
    expect(decodedUrl).toContain("Name: Karim Benali");
    expect(decodedUrl).toContain("Phone: +213551234567");
    expect(decodedUrl).toContain("Wilaya: 16 - Alger");
    expect(decodedUrl).toContain("Address: 14 Rue Didouche Mourad");
    expect(decodedUrl).toContain("Notes: Delivery after 2pm please");
    expect(decodedUrl).toContain("klint-recline");

    // 9. Verify no console errors
    const realErrors = consoleErrors.filter(e => !e.includes("turbopack") && !e.includes("favicon"));
    expect(realErrors).toEqual([]);
  });

  test("missing WhatsApp number produces safe state without broken link", async () => {
    const msg = buildWhatsAppMessage({
      orderId: "AT-20260925-9999",
      customerName: "Test Customer",
      customerPhone: "+213551234567",
      wilaya: "Algiers",
      deliveryAddress: "Street 1",
      items: [{ slug: "klint-recline", qty: 1, priceBase: 3450 }],
      subtotal: 3450,
    });
    // Missing / empty number returns null
    const url = getWhatsAppUrl(msg, "");
    expect(url).toBeNull();

    const urlUndefined = getWhatsAppUrl(msg, undefined);
    // If env is set it uses env, but with explicit empty string it returns null
    expect(getWhatsAppUrl(msg, "   ")).toBeNull();
  });

  test("mobile viewport flow (375x667)", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`console.error: ${msg.text()}`);
    });

    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto("/product/klint-recline");
    await page.locator("#addToBagBtn").click();

    await expect(page).toHaveURL(/\/cart/);
    await page.getByRole("link", { name: /proceed to checkout/i }).click();

    await expect(page).toHaveURL(/\/checkout/);
    await page.fill("#name", "Samir Bouzid");
    await page.fill("#phone", "+213550998877");
    await page.selectOption("#wilaya", "31 - Oran");
    await page.fill("#address", "Boulevard de la Soummam");

    await page.getByRole("button", { name: /confirm order/i }).click();

    await expect(page.getByRole("heading", { name: "Order Confirmed" })).toBeVisible({ timeout: 10000 });
    const whatsappBtn = page.locator("#whatsappOrderBtn");
    await expect(whatsappBtn).toBeVisible();
    const href = await whatsappBtn.getAttribute("href");
    expect(href).toContain("https://wa.me/213550000000");

    const realErrors = consoleErrors.filter(e => !e.includes("turbopack") && !e.includes("favicon"));
    expect(realErrors).toEqual([]);
  });
});
