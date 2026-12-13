import CheckoutPageClient from "./pageClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Checkout — ATELIER" };

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
