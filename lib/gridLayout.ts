import type { Product } from "../types/product";
import type { RichContentConfig } from "../types/richContent";

export type GridItem =
  | { kind: "product"; product: Product }
  | { kind: "rich"; config: RichContentConfig };

/**
 * Count only product rows, not rich content rows.
 * A banner is placed after a complete product row, and only when a
 * subsequent matching product exists (even if not yet revealed).
 */
export function buildGridItems(
  visible: readonly Product[],
  total: number,
  columns: number,
  configs: readonly RichContentConfig[],
): GridItem[] {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new Error("Column count must be a positive integer.");
  }

  const byIndex = new Map<number, RichContentConfig[]>();
  for (const config of configs) {
    if (!Number.isInteger(config.afterRow) || config.afterRow < 1) continue;
    const index = config.afterRow * columns;
    if (index >= total || index > visible.length) continue;
    const items = byIndex.get(index) ?? [];
    items.push(config);
    byIndex.set(index, items);
  }

  const result: GridItem[] = [];
  visible.forEach((product, index) => {
    result.push({ kind: "product", product });
    for (const config of byIndex.get(index + 1) ?? []) {
      result.push({ kind: "rich", config });
    }
  });
  return result;
}
