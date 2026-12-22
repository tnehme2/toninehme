"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useProducts } from "../hooks/useProducts";
import { ALL_CATEGORIES, filterProducts, getCategories, INITIAL_COUNT, nextVisibleCount } from "../lib/products";
import type { Product } from "../types/product";
import { EmptyState, ErrorState, LoadingState } from "./CatalogStates";
import CategoryFilter from "./CategoryFilter";
import ProductGrid from "./ProductGrid";

export default function ProductListing() {
  const { state, retry } = useProducts();

  return (
    <main className="page">
      <h1>Product Listing Page</h1>
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}
      {state.status === "success" && <Catalog products={state.products} />}
    </main>
  );
}

function Catalog({ products }: { products: Product[] }) {
  const [{ category, visibleCount }, setView] = useState({
    category: ALL_CATEGORIES,
    visibleCount: INITIAL_COUNT
  });
  const sentinelRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(() => getCategories(products), [products]);
  const matchingProducts = useMemo(() => filterProducts(products, category), [products, category]);
  const visibleProducts = useMemo(() => matchingProducts.slice(0, visibleCount), [matchingProducts, visibleCount]);
  const total = matchingProducts.length;
  const hasMore = visibleProducts.length < total;

  function changeCategory(nextCategory: string) {
    // Reset the filter and visible window as one atomic state update.
    setView({ category: nextCategory, visibleCount: INITIAL_COUNT });
  }

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    const nextCount = nextVisibleCount(visibleCount, total);
    // Ignore callbacks from an older filter or already-revealed batch.
    setView((previous) => previous.category === category && previous.visibleCount === visibleCount
      ? { ...previous, visibleCount: nextCount }
      : previous);
  }, [category, hasMore, total, visibleCount]);

  useInfiniteScroll(sentinelRef, hasMore, loadMore);

  return (
    <>
      <div className="catalog-toolbar">
        <CategoryFilter categories={categories} value={category} onChange={changeCategory} />
        <p className="results-count" role="status">
          Showing {visibleProducts.length} of {total} products
        </p>
      </div>
      {total === 0 ? (
        <EmptyState onClear={category !== ALL_CATEGORIES ? () => changeCategory(ALL_CATEGORIES) : undefined} />
      ) : (
        <>
          <ProductGrid products={visibleProducts} totalMatching={total} />
          <div className="catalog-end" ref={sentinelRef}>
            {hasMore ? (
              <button type="button" className="load-more" onClick={loadMore}>
                <span aria-hidden="true">↓</span> Continue loading products <span aria-hidden="true">↓</span>
              </button>
            ) : (
              <p role="status">All {total} products displayed.</p>
            )}
          </div>
        </>
      )}
    </>
  );
}
