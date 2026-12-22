"use client";

import { useEffect, useState } from "react";
import { fetchProducts } from "@/lib/productService";
import type { Product } from "@/types/product";

type State =
  | { status: "loading" }
  | { status: "success"; products: Product[] }
  | { status: "error"; message: string };

export function useProducts() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal)
      .then(products => {
        if (!controller.signal.aborted) setState({ status: "success", products });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Unable to load products.",
          });
        }
      });

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt(previous => previous + 1);
  }

  return { state, retry };
}
