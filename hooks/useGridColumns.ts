"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

// CSS owns the breakpoints. JS only reads the resulting custom property so the
// insertion index tracks the *actual* number of columns without duplicating rules.
export function useGridColumns(gridRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [columns, setColumns] = useState(1);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!enabled || !grid) return;

    const measure = () => {
      const value = Number.parseInt(getComputedStyle(grid).getPropertyValue("--grid-columns"), 10);
      setColumns(Number.isInteger(value) && value > 0 ? value : 1);
    };

    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(grid);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [gridRef, enabled]);

  return columns;
}
