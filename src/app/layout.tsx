import "./globals.css";
import { CartProvider } from "@/lib/cart-context";

export const metadata = {
  title: "Atelier — Premium Furniture",
  description: "High-end industrial craftsmanship, architectural restraint.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-sans antialiased flex flex-col min-h-screen">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
