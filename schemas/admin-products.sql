CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  price_base integer NOT NULL DEFAULT 0,
  category text,
  active boolean DEFAULT true,
  stock_quantity integer DEFAULT 0,
  stock_low_threshold integer DEFAULT 3,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_colors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS product_sizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  label text NOT NULL,
  value text
);

CREATE TABLE IF NOT EXISTS product_specs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  spec_key text NOT NULL,
  spec_value text NOT NULL
);

CREATE TABLE IF NOT EXISTS product_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY products_select ON products FOR SELECT USING (true);
CREATE POLICY products_insert ON products FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
-- Child tables are only ever written through the service-role key (admin API
-- routes), so they need a public SELECT policy but no insert/update policy.
CREATE POLICY product_colors_select ON product_colors FOR SELECT USING (true);
CREATE POLICY product_sizes_select ON product_sizes FOR SELECT USING (true);
CREATE POLICY product_specs_select ON product_specs FOR SELECT USING (true);
CREATE POLICY product_photos_select ON product_photos FOR SELECT USING (true);

CREATE OR REPLACE FUNCTION create_order_atomic(
  p_customer_name text,
  p_customer_phone text,
  p_wilaya text,
  p_delivery_address text,
  p_notes text,
  p_subtotal int,
  p_items jsonb
) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  v_order_id text;
  v_order_uuid uuid;
  it jsonb;
  v_qty int;
  v_slug text;
  v_price int;
BEGIN
  -- 1. Atomic stock deduction with concurrency guard (UPDATE ... WHERE stock >= qty)
  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_slug := (it->>'slug')::text;
    v_qty := (it->>'qty')::int;
    IF v_qty IS NULL OR v_qty < 1 OR v_slug IS NULL THEN
      RAISE EXCEPTION 'Invalid item: %', it;
    END IF;
    UPDATE products SET stock_quantity = stock_quantity - v_qty
      WHERE slug = v_slug AND stock_quantity >= v_qty;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient stock for % (qty %)', v_slug, v_qty;
    END IF;
  END LOOP;

  -- 2. Create order (only if all deductions succeeded)
  v_order_id := 'AT-' || to_char(NOW(), 'YYYYMMDD') || '-' || floor(random()*9000+1000)::int;
  INSERT INTO orders (order_id, customer_name, customer_phone, wilaya, delivery_address, notes, status, subtotal)
    VALUES (v_order_id, p_customer_name, p_customer_phone, p_wilaya, p_delivery_address, p_notes, 'pending', coalesce(p_subtotal,0))
    RETURNING id INTO v_order_uuid;

  -- 3. Insert order_items
  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_slug := (it->>'slug')::text;
    v_qty := (it->>'qty')::int;
    v_price := coalesce((it->>'price_base')::int, 0);
    INSERT INTO order_items (order_id, slug, quantity, price_base) VALUES (v_order_uuid, v_slug, v_qty, v_price);
  END LOOP;

  RETURN jsonb_build_object('order_id', v_order_id, 'order_db_id', v_order_uuid);
EXCEPTION WHEN OTHERS THEN
  -- Rollback: the entire transaction is automatically rolled back by Postgres when exception propagates.
  -- No manual compensation needed because single function = single transaction block.
  RAISE;
END;
$$;

CREATE OR REPLACE FUNCTION decrement_product_stock(p_slug text, p_qty integer)
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE products SET stock_quantity = stock_quantity - p_qty WHERE slug = p_slug AND stock_quantity >= p_qty;
END;
$$;
