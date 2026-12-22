import type { ReactNode } from "react";
import type { RichContentConfig, RichContentType } from "@/types/richContent";
import { PromotionalBanner } from "./PromotionalBanner";

// The mapped registry requires a renderer for every allowed type.
type Registry = {
  [K in RichContentType]: (config: RichContentConfig<K>) => ReactNode;
};

const registry: Registry = {
  promotionalBanner: config => <PromotionalBanner {...config.props} />,
};

// Generic indexed access retains the correlation between type and props.
export function RichContentRenderer<K extends RichContentType>({ config }: { config: RichContentConfig<K> }) {
  return registry[config.type](config);
}
