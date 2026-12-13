// Applies the pending schema fixes directly over Postgres, since the
// service-role REST key can't run DDL. Idempotent — safe to re-run.
//
// Usage: node scripts/migrate.js

const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

const SQL = `
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS stock_quantity integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stock_low_threshold integer DEFAULT 3;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_colors' AND policyname = 'product_colors_select') THEN
    CREATE POLICY product_colors_select ON product_colors FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_sizes' AND policyname = 'product_sizes_select') THEN
    CREATE POLICY product_sizes_select ON product_sizes FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_specs' AND policyname = 'product_specs_select') THEN
    CREATE POLICY product_specs_select ON product_specs FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'product_photos' AND policyname = 'product_photos_select') THEN
    CREATE POLICY product_photos_select ON product_photos FOR SELECT USING (true);
  END IF;
END $$;
`;

async function main() {
  const env = loadEnv();
  if (!env.DATABASE_URL) {
    console.error("Missing DATABASE_URL in .env");
    process.exit(1);
  }
  const client = new Client({ connectionString: env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    await client.query(SQL);
    console.log("Migration applied.");
  } finally {
    await client.end();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
