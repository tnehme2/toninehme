"use client";

import type { Product } from "@/types/product";
import type { RichContentConfig } from "@/types/richContent";
import { buildGridItems } from "@/lib/gridLayout";
import { useResponsiveColumns } from "@/hooks/useResponsiveColumns";
import { ProductCard } from "./ProductCard";
import { RichContentRenderer } from "./RichContentRenderer";

export function ProductGrid({ products, total, richContent, onAdd }: {
  products: readonly Product[];
  total: number;
  richContent: readonly RichContentConfig[];
  onAdd: (product: Product) => void;
}) {
  const columns = useResponsiveColumns();
  const items = buildGridItems(products, total, columns, richContent);

  return (
    <div className="product-grid" data-columns={columns}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {items.map(item => item.kind === "product" ? (
        <ProductCard key={`product-${item.product.id}`} product={item.product} onAdd={onAdd} />
      ) : (
        <div className="rich-content" key={`rich-${item.config.id}`}
          data-rich-id={item.config.id}>
          <RichContentRenderer config={item.config} />
        </div>
      ))}
    </div>
  );
}
