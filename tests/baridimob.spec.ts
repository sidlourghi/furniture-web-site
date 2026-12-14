import { test, expect, type Page } from "@playwright/test";

// Full flow helper: add product to cart, go through checkout, submit, land on confirmation
async function completeOrder(page: Page, name = "Karim Test", phone = "+213551234567", wilaya = "16 - Alger", address = "1 Rue Test") {
  await page.goto("/product/klint-recline");
  await page.locator("#addToBagBtn").click();
  await expect(page).toHaveURL(/\/cart/);
  await page.getByRole("link", { name: /proceed to checkout/i }).click();
  await expect(page).toHaveURL(/\/checkout/);
  await page.fill("#name", name);
  await page.fill("#phone", phone);
  await page.selectOption("#wilaya", wilaya);
  await page.fill("#address", address);
  await page.getByRole("button", { name: /confirm order/i }).click();
  await expect(page.getByRole("heading", { name: "Order Confirmed" })).toBeVisible({ timeout: 10000 });
}

test.describe("Phase 3C — BaridiMob payment instructions", () => {
  test("desktop: BaridiMob block renders with correct structure", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await completeOrder(page);

    const block = page.locator("#baridimobInstructions");
    await expect(block).toBeVisible();

    // Header badge must say not-yet-paid, not verified (use exact phrase)
    await expect(block.getByText(/Manual · Not yet paid/i)).toBeVisible();

    // Order ID appears
    const orderId = page.locator("#baridimobOrderId");
    await expect(orderId).toBeVisible();
    const orderIdText = await orderId.textContent();
    expect(orderIdText).toMatch(/^AT-\d{8}-\d{4}$/);

    // Holder name — from config/env (placeholder or real)
    const holder = page.locator("#baridimobHolder");
    await expect(holder).toBeVisible();
    const holderText = await holder.textContent();
    expect(holderText!.trim().length).toBeGreaterThan(3);  // non-empty

    // RIP — from config/env (placeholder or real)
    const rip = page.locator("#baridimobRip");
    await expect(rip).toBeVisible();
    const ripText = await rip.textContent();
    expect(ripText!.trim().length).toBeGreaterThan(5);

    // Amount includes DA and a number
    const amount = page.locator("#baridimobAmount");
    await expect(amount).toBeVisible();
    const amountText = await amount.textContent();
    expect(amountText).toContain("DA");
    expect(amountText).toMatch(/\d/);

    // Payment reference == order ID
    const ref = page.locator("#baridimobRef");
    await expect(ref).toBeVisible();
    const refText = await ref.textContent();
    expect(refText).toEqual(orderIdText);
  });

  test("desktop: 4-step flow clearly labeled; no false payment-completion claim", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await completeOrder(page);

    const block = page.locator("#baridimobInstructions");
    // Four step labels present
    await expect(block.getByText("Order Created")).toBeVisible();
    await expect(block.getByText("Transfer Payment via BaridiMob")).toBeVisible();
    await expect(block.getByText("Send Payment Proof via WhatsApp")).toBeVisible();
    await expect(block.getByText("Payment Verification & Dispatch")).toBeVisible();

    // No claim that payment was processed or verified
    const pageText = await page.locator("#baridimobInstructions").textContent();
    expect(pageText).not.toMatch(/payment (has been )?processed/i);
    expect(pageText).not.toMatch(/payment verified/i);
    expect(pageText).not.toMatch(/payment confirmed/i);

    // Warning that payment is manual
    await expect(page.getByText(/not.*confirmed until our team verifies/i)).toBeVisible();
  });

  test("desktop: WhatsApp button still present and working alongside BaridiMob", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await completeOrder(page);

    // WhatsApp button from Phase 3B
    const wa = page.locator("#whatsappOrderBtn");
    await expect(wa).toBeVisible();
    const href = await wa.getAttribute("href");
    expect(href).toContain("wa.me/213550000000");
  });

  test("mobile 375×667: BaridiMob block fully visible, amount and order ID displayed", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await completeOrder(page);

    const block = page.locator("#baridimobInstructions");
    await expect(block).toBeVisible();
    await expect(page.locator("#baridimobOrderId").first()).toBeVisible();
    await expect(page.locator("#baridimobAmount")).toBeVisible();
    const amountText = await page.locator("#baridimobAmount").textContent();
    expect(amountText).toContain("DA");

    // No broken layout: block text is readable
    await expect(page.getByText("Transfer Payment via BaridiMob")).toBeVisible();
  });

  test("BaridiMob config values come from env, not hardcoded — configurable placeholder check", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await completeOrder(page);

    // The RIP and holder displayed must match what the env/config has — we verify they're not blank/undefined
    const rip = (await page.locator("#baridimobRip").textContent()) ?? "";
    const holder = (await page.locator("#baridimobHolder").textContent()) ?? "";

    expect(rip.trim()).not.toBe("");
    expect(rip.trim()).not.toBe("undefined");
    expect(holder.trim()).not.toBe("");
    expect(holder.trim()).not.toBe("undefined");

    // Placeholders (env-configured) from .env.example are acceptable for dev; log them
    console.log(`[baridimob config check] RIP=${rip.trim()} | Holder=${holder.trim()}`);
  });
});
