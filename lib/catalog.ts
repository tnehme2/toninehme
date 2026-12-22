import type { Product } from "../types/product";

export const INITIAL_COUNT = 12;
export const PAGE_SIZE = 4;

export function getCategories(products: readonly Product[]): string[] {
  return [...new Set(products.map(product => product.category))].sort();
}

// null means all categories, avoiding collisions with real category names.
export function filterProducts(products: readonly Product[], category: string | null): Product[] {
  return category === null ? [...products] : products.filter(p => p.category === category);
}

export function nextVisibleCount(current: number, total: number, pageSize = PAGE_SIZE): number {
  return Math.min(current + pageSize, total);
}
