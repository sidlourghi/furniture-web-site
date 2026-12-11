export function buildWhatsAppMessage(
  data: {
    orderId: string;
    customerName: string;
    customerPhone: string;
    wilaya: string;
    deliveryAddress: string;
    notes?: string;
    items: { slug: string; qty: number; priceBase: number }[];
    subtotal: number;
  }
) {
  const lines: string[] = [];
  lines.push(`Order: ${data.orderId}`);
  lines.push(`Name: ${data.customerName}`);
  lines.push(`Phone: ${data.customerPhone}`);
  lines.push(`Wilaya: ${data.wilaya}`);
  lines.push(`Address: ${data.deliveryAddress}`);
  if (data.notes) lines.push(`Notes: ${data.notes}`);
  lines.push("Products:");
  for (const it of data.items) {
    lines.push(`- ${it.slug} x${it.qty} (DA${it.priceBase.toLocaleString()})`);
  }
  lines.push(`Total: DA${data.subtotal.toLocaleString()}`);
  return lines.join("\n");
}

export function getWhatsAppUrl(message: string, businessNumber?: string) {
  const num = (businessNumber || process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER || '').replace(/[^0-9]/g, '');
  if (!num) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${num}?text=${encoded}`;
}
