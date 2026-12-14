import { createClient } from "@supabase/supabase-js";
import { serverRoleKey, serverRoleSupabaseUrl } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { order_id, phone } = await req.json();
    if (!order_id || !phone || typeof order_id !== "string" || typeof phone !== "string") {
      return NextResponse.json({ error: "Order ID and phone required." }, { status: 400 });
    }
    const sb = createClient(serverRoleSupabaseUrl, serverRoleKey || "");
    // Lookup by order_id (public identifier) + phone; only expose safe fields
    const { data: order, error } = await sb
      .from("orders")
      .select("id, order_id, customer_name, customer_phone, wilaya, status, subtotal, created_at, payment_status")
      .eq("order_id", order_id.trim())
      .eq("customer_phone", phone.trim())
      .single();
    if (error || !order) {
      return NextResponse.json({ error: "Order not found or details do not match." }, { status: 404 });
    }
    // Fetch items safely (only slug/qty/price_base)
    const { data: items } = await sb.from("order_items").select("slug, quantity, price_base").eq("order_id", order.id);
    return NextResponse.json({ ok: true, order, items: items || [] });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed." }, { status: 500 });
  }
}
