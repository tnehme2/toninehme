"use client";

import { useSyncExternalStore } from "react";

// The same returned value drives both CSS layout and insertion logic.
const DESKTOP = "(min-width: 1024px)";
const TABLET = "(min-width: 768px)";

function getColumns() {
  if (window.matchMedia(DESKTOP).matches) return 4;
  if (window.matchMedia(TABLET).matches) return 3;
  return 2;
}

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(DESKTOP), window.matchMedia(TABLET)];
  queries.forEach(query => query.addEventListener("change", onChange));
  return () => queries.forEach(query => query.removeEventListener("change", onChange));
}

function getServerColumns() {
  return 2;
}

export function useResponsiveColumns() {
  return useSyncExternalStore(subscribe, getColumns, getServerColumns);
}
