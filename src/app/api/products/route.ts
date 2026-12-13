import { NextRequest, NextResponse } from "next/server";
import { getProductsBySlugs } from "@/lib/products";

export async function GET(req: NextRequest) {
  const slugsParam = req.nextUrl.searchParams.get("slugs") || "";
  const slugs = slugsParam.split(",").map((s) => s.trim()).filter(Boolean);
  const products = await getProductsBySlugs(slugs);
  return NextResponse.json({ products });
}
