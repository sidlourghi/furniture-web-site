import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Server-side only: service-role key must come from server env, never exposed to client.
// If env is missing, we return a clear error and do NOT invent a fake DB response.
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, '');
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // server-side secret

export async function POST(req: NextRequest) {
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: 'Supabase configuration missing. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' },
      { status: 503 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const body = await req.json();
    const { customer_name, customer_phone, wilaya, delivery_address, notes, items, subtotal } = body;

    // Basic validation
    if (!customer_name || !customer_phone || !wilaya || !delivery_address) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No items.' }, { status: 400 });
    }

    // Atomic: deduction + order + items in one Postgres transaction
    const { data: atomicData, error: atomicErr } = await supabase.rpc('create_order_atomic', {
      p_customer_name: customer_name,
      p_customer_phone: customer_phone,
      p_wilaya: wilaya,
      p_delivery_address: delivery_address,
      p_notes: notes || null,
      p_subtotal: subtotal || 0,
      p_items: items.map((it: any) => ({
        slug: it.slug,
        qty: it.qty ?? 1,
        price_base: it.price_base ?? 0,
      })),
    });
    if (atomicErr) {
      console.error('Atomic order error:', atomicErr);
      // Distinguish stock insufficient from other DB errors via message heuristic
      const msg = (atomicErr.message || '').toLowerCase();
      if (msg.includes('insufficient stock')) {
        return NextResponse.json({ error: 'Insufficient stock or concurrent conflict.' }, { status: 400 });
      }
      return NextResponse.json({ error: 'Order creation failed.', detail: atomicErr.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, order_id: atomicData?.order_id, order_db_id: atomicData?.order_db_id }, { status: 201 });
  } catch (e: any) {
    console.error('API error:', e);
    return NextResponse.json({ error: 'Unexpected server error.', detail: e?.message || String(e) }, { status: 500 });
  }
}
