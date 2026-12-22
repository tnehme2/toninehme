import type { Product } from "../types/product";

export const PRODUCTS_URL = "https://fakestoreapi.com/products";
export const INITIAL_COUNT = 12;
export const PAGE_SIZE = 4;
export const ALL_CATEGORIES = "";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value) || !isRecord(value.rating)) return false;
  return (
    typeof value.id === "number" && Number.isInteger(value.id) &&
    typeof value.title === "string" && value.title.trim().length > 0 &&
    typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0 &&
    typeof value.description === "string" &&
    typeof value.category === "string" && value.category.trim().length > 0 &&
    typeof value.image === "string" &&
    typeof value.rating.rate === "number" && Number.isFinite(value.rating.rate) &&
    value.rating.rate >= 0 && value.rating.rate <= 5 &&
    typeof value.rating.count === "number" && Number.isInteger(value.rating.count) &&
    value.rating.count >= 0
  );
}

// Validate the unknown network response before passing it to typed UI code.
export function parseProducts(value: unknown): Product[] {
  if (!Array.isArray(value) || !value.every(isProduct)) {
    throw new Error("The catalog returned unexpected product data.");
  }
  // Keep the first record for each ID, preserving the API's display order.
  const seen = new Set<number>();
  return value.filter((product) => {
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}

export async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Could not load the catalog (HTTP ${response.status}).`);
  }
  return parseProducts(await response.json());
}

export function getCategories(products: readonly Product[]): string[] {
  return [...new Set(products.map((product) => product.category))].sort();
}

export function filterProducts(products: readonly Product[], category: string): Product[] {
  return products.filter((product) => category === ALL_CATEGORIES || product.category === category);
}

export function nextVisibleCount(current: number, total: number): number {
  return Math.min(current + PAGE_SIZE, total);
}

export function formatCategory(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}
