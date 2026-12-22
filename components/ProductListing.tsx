"use client";

import { useCallback, useMemo, useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { filterProducts, getCategories, INITIAL_COUNT, nextVisibleCount } from "@/lib/catalog";
import { DEFAULT_PRODUCT_URL, PRODUCT_URL } from "@/lib/productService";
import { richContentConfig } from "@/config/richContent.config";
import type { Product } from "@/types/product";
import { CategoryFilter } from "./CategoryFilter";
import { ProductGrid } from "./ProductGrid";
import { EmptyState, ErrorState, LoadingState } from "./ListingStates";

export function ProductListing() {
  const { state, retry } = useProducts();

  return (
    <main className="listing">
      <h1>Product Listing Page</h1>
      {PRODUCT_URL !== DEFAULT_PRODUCT_URL && <p className="fixture-notice">Practice data source: {PRODUCT_URL}</p>}
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}
      {state.status === "success" && <Catalog products={state.products} />}
    </main>
  );
}

function Catalog({ products }: { products: Product[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [feedback, setFeedback] = useState("");

  const categories = useMemo(() => getCategories(products), [products]);
  const filtered = useMemo(() => filterProducts(products, category), [products, category]);
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const loadMore = useCallback(() => {
    setVisibleCount(current => nextVisibleCount(current, filtered.length));
  }, [filtered.length]);

  const sentinelRef = useInfiniteScroll(hasMore, loadMore, visible.length);

  function changeCategory(next: string | null) {
    setCategory(next);
    setVisibleCount(INITIAL_COUNT);
    setFeedback("");
  }

  function addToCart(product: Product) {
    setFeedback(`${product.title} selected. Demo only — no cart is stored.`);
  }

  return (
    <>
      <CategoryFilter categories={categories} value={category} onChange={changeCategory} />
      <div className="listing-meta">
        <p role="status">Showing {visible.length} of {filtered.length} products</p>
        <p className="cart-feedback" role="status">{feedback}</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState onClear={category !== null ? () => changeCategory(null) : undefined} />
      ) : (
        <>
          <ProductGrid products={visible} total={filtered.length} richContent={richContentConfig} onAdd={addToCart} />
          {hasMore ? (
            <div className="pagination" ref={sentinelRef}>
              <button className="secondary-button" type="button" onClick={loadMore}>
                ↓ Continue loading products ↓
              </button>
            </div>
          ) : (
            <p className="pagination" role="status">All matching products displayed.</p>
          )}
        </>
      )}
    </>
  );
}
