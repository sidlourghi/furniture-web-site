export interface Product {
  slug: string;
  name: string;
  price: string;
  price_base: number;
  ref: string;
  badge: string;
  description: string;
  image: string;
  category: string;
  in_stock: boolean;
  stock_quantity?: number;
  stock_low_threshold?: number;
  stock_status?: "In Stock" | "Low Stock" | "Out of Stock";
  colors?: string[];
  sizes?: string[];
  specs?: Record<string, string>;
  photos?: { src: string; alt: string }[];
}
