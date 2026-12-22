import type { RichContentConfig } from "../components/rich-content/registry";

// Change afterRow to 1 or 3 and save. No grid logic needs to change.
export const richContentConfig: readonly RichContentConfig[] = [
  {
    id: "discover-products",
    type: "promotion",
    afterRow: 2,
    props: {
      title: "Discover more products",
      description: "Explore more of our catalog below."
    }
  }
];
