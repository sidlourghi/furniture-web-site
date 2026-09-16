import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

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
        <Header />
        <main className="w-full pt-[80px] flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
