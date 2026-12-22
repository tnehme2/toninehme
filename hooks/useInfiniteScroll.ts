"use client";

import { useEffect, type RefObject } from "react";

export function useInfiniteScroll(
  sentinelRef: RefObject<HTMLDivElement | null>,
  hasMore: boolean,
  loadMore: () => void
) {
  useEffect(() => {
    const target = sentinelRef.current;
    if (!hasMore || !target || typeof IntersectionObserver === "undefined") return;

    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!active || !entries.some((entry) => entry.isIntersecting)) return;
        // One batch per observer. The effect reconnects after the next render.
        active = false;
        observer.disconnect();
        loadMore();
      },
      { root: null, rootMargin: "180px 0px", threshold: 0 }
    );
    observer.observe(target);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [sentinelRef, hasMore, loadMore]);
}
