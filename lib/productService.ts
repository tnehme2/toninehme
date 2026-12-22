import type { Product } from "../types/product";

export const DEFAULT_PRODUCT_URL = "https://fakestoreapi.com/products";
export const PRODUCT_URL =
  process.env.NEXT_PUBLIC_PRODUCT_API_URL || DEFAULT_PRODUCT_URL;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value) || !isRecord(value.rating)) return false;
  const { id, title, price, description, category, image, rating } = value;
  return (
    typeof id === "number" && Number.isSafeInteger(id) && id > 0 &&
    typeof title === "string" && title.trim().length > 0 &&
    typeof price === "number" && Number.isFinite(price) && price >= 0 &&
    typeof description === "string" &&
    typeof category === "string" && category.trim().length > 0 &&
    typeof image === "string" && image.trim().length > 0 &&
    typeof rating.rate === "number" && Number.isFinite(rating.rate) &&
    rating.rate >= 0 && rating.rate <= 5 &&
    typeof rating.count === "number" && Number.isSafeInteger(rating.count) &&
    rating.count >= 0
  );
}

/** Validate external data and keep the first occurrence of each ID. */
export function parseProducts(data: unknown): Product[] {
  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new Error("The product service returned an unexpected response.");
  }
  const unique = new Map<number, Product>();
  for (const product of data) {
    if (!unique.has(product.id)) unique.set(product.id, product);
  }
  return [...unique.values()];
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCT_URL, { signal });
  if (!response.ok) {
    throw new Error(`Product request failed (HTTP ${response.status}).`);
  }
  return parseProducts(await response.json());
}
