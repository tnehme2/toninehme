"use client";

import { useEffect, useRef } from "react";

/**
 * Observe once per visible batch. Re-arming on reveal handles tall viewports
 * where the sentinel remains in the prefetch area after a batch is added.
 */
export function useInfiniteScroll(hasMore: boolean, onLoadMore: () => void, visibleCount: number) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!hasMore || !target || !("IntersectionObserver" in window)) return;

    let fired = false;
    const observer = new IntersectionObserver(entries => {
      if (!fired && entries.some(entry => entry.isIntersecting)) {
        fired = true;
        observer.disconnect();
        onLoadMore();
      }
    }, { rootMargin: "0px 0px 150px 0px" });

    observer.observe(target);
    return () => {
      fired = true;
      observer.disconnect();
    };
  }, [hasMore, onLoadMore, visibleCount]);

  return sentinelRef;
}
