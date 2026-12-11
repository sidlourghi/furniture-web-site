import { test, expect } from '@playwright/test';
import { buildWhatsAppMessage, getWhatsAppUrl } from '../src/lib/whatsapp';

test.describe('WhatsApp order message', () => {
  test('includes order id, customer, products, total', () => {
    const msg = buildWhatsAppMessage({
      orderId: 'AT-20260920-1234',
      customerName: 'Amine',
      customerPhone: '+213551234567',
      wilaya: 'Algiers',
      deliveryAddress: 'Rue 12, Bâtiment B',
      notes: 'Livraison matin',
      items: [{ slug: 'chair-industrial', qty: 2, priceBase: 350 }],
      subtotal: 700,
    });
    expect(msg).toContain('AT-20260920-1234');
    expect(msg).toContain('Amine');
    expect(msg).toContain('chair-industrial x2 (DA350)');
    expect(msg).toContain('DA700');
  });

  test('encodes Arabic and special chars via URL', () => {
    const msg = 'Name: كريم\nNote: spécial';
    const url = getWhatsAppUrl(msg, '+213550000000');
    expect(url).toContain('https://wa.me/213550000000');
    expect(url).not.toContain(' ');
  });

  test('returns null when number missing', () => {
    expect(getWhatsAppUrl('hello', '')).toBeNull();
  });
});
