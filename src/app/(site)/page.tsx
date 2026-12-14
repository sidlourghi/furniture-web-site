import { HeroSection } from "@/components/hero-section";
import { getProductBySlug } from "@/lib/products";

export default async function HomePage() {
  const featured = await getProductBySlug("klint-recline");
  return (
    <div>
      <HeroSection product={featured} />
    </div>
  );
}
