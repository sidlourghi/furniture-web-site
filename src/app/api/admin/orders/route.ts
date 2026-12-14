import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, serverRoleKey, serverRoleSupabaseUrl } from "@/lib/supabase-server";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const user = await getAdminUser(supabase);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!serverRoleSupabaseUrl || !serverRoleKey) {
    return NextResponse.json({ error: "Service role missing" }, { status: 503 });
  }
  const sb = createClient(serverRoleSupabaseUrl, serverRoleKey);
  const body = await req.json();
  const { id, status, payment_status, verified_by } = body;

  const updates: Record<string, unknown> = {};
  if (status !== undefined) updates.status = status;
  if (payment_status !== undefined) {
    updates.payment_status = payment_status;
    if (payment_status === "verified") {
      updates.payment_verified_at = new Date().toISOString();
      updates.payment_verified_by = verified_by || "admin";
    } else if (payment_status === "rejected") {
      updates.payment_verified_at = null;
      updates.payment_verified_by = null;
    } else if (payment_status === "unverified") {
      updates.payment_verified_at = null;
      updates.payment_verified_by = null;
    }
  }

  const { error } = await sb.from("orders").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, updates });
}
