"use client";

import { useEffect, useState } from "react";
import { fetchProducts } from "../lib/products";
import type { Product } from "../types/product";

type CatalogState =
  | { status: "loading" }
  | { status: "success"; products: Product[] }
  | { status: "error"; message: string };

export function useProducts() {
  const [state, setState] = useState<CatalogState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    // Do not leave a stalled upstream request in the loading state indefinitely.
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    async function load() {
      try {
        const products = await fetchProducts(controller.signal);
        if (active) setState({ status: "success", products });
      } catch (error: unknown) {
        if (!active) return;
        const message = controller.signal.aborted
          ? "The catalog request timed out. Please try again."
          : error instanceof Error
            ? error.message
            : "An unexpected error occurred.";
        setState({ status: "error", message });
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void load();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return { state, retry };
}
