import type { Product } from "../types/product";
import type { RichContentConfig } from "../components/rich-content/registry";

export type GridItem =
  | { kind: "product"; product: Product }
  | { kind: "rich"; entry: RichContentConfig };

/**
 * afterRow counts PRODUCT rows only, not inserted rich content rows.
 * Use the responsive column count to convert a row number to a product index.
 * Do not split a product row or insert a banner with no subsequent matching product.
 */
export function buildGridItems(
  visible: readonly Product[],
  columns: number,
  totalMatching: number,
  config: readonly RichContentConfig[]
): GridItem[] {
  const columnCount = Number.isInteger(columns) && columns > 0 ? columns : 1;
  const insertions = new Map<number, RichContentConfig[]>();
  const seenIds = new Set<string>();

  for (const entry of config) {
    if (!Number.isInteger(entry.afterRow) || entry.afterRow < 1 || seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    const index = entry.afterRow * columnCount;
    if (index >= totalMatching || index > visible.length) continue;
    insertions.set(index, [...(insertions.get(index) ?? []), entry]);
  }

  const items: GridItem[] = [];
  visible.forEach((product, index) => {
    items.push({ kind: "product", product });
    for (const entry of insertions.get(index + 1) ?? []) {
      items.push({ kind: "rich", entry });
    }
  });
  return items;
}
