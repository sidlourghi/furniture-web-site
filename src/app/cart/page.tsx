import type { Metadata } from "next";
import CartPageClient from "./pageClient";

export const metadata: Metadata = { title: "Your Bag — ATELIER" };

export default function CartPage() {
  return <CartPageClient />;
}
