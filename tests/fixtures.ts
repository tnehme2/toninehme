import type { Product } from "../types/product";

// Synthetic fixture, deliberately separate from runtime data.
export const fixtureProducts: Product[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  title: `Practice product ${index + 1}`,
  price: 12.5 + index,
  description: "A product for deterministic validation.",
  category: index < 6 ? "electronics" : index < 10 ? "jewelery" : "clothing",
  image: "https://fakestoreapi.com/img/test.png",
  rating: { rate: 4.2, count: 25 + index }
}));
