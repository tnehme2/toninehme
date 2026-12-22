"use client";

import { useMemo, useRef } from "react";
import { richContentConfig } from "../config/richContent.config";
import { useGridColumns } from "../hooks/useGridColumns";
import { buildGridItems } from "../lib/grid";
import type { Product } from "../types/product";
import ProductCard from "./ProductCard";
import RichContent from "./rich-content/RichContent";

interface ProductGridProps {
  products: readonly Product[];
  totalMatching: number;
}

export default function ProductGrid({ products, totalMatching }: ProductGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const columns = useGridColumns(gridRef, products.length > 0);
  const items = useMemo(
    () => buildGridItems(products, columns, totalMatching, richContentConfig),
    [products, columns, totalMatching]
  );

  return (
    <div className="product-grid" ref={gridRef} data-testid="product-grid" aria-label="Products">
      {items.map((item) =>
        item.kind === "product" ? (
          <ProductCard key={`product-${item.product.id}`} product={item.product} />
        ) : (
          <div className="rich-grid-item" key={`rich-${item.entry.id}`} data-rich-id={item.entry.id}>
            <RichContent entry={item.entry} />
          </div>
        )
      )}
    </div>
  );
}
