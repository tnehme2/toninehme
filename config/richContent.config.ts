import type { RichContentConfig } from "@/types/richContent";

// Try changing afterRow from 2 to 1 or 3. No grid edits needed.
export const richContentConfig: readonly RichContentConfig[] = [
  {
    id: "discover-promotion",
    type: "promotionalBanner",
    afterRow: 2,
    props: {
      title: "Discover more products",
      description: "Full-width rich content component",
    },
  },
];
