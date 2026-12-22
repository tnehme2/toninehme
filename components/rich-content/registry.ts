import type { ComponentType } from "react";
import PromotionBanner, { type PromotionBannerProps } from "./PromotionBanner";

// 1. Add a new type and its props here.
export interface RichPropsByType {
  promotion: PromotionBannerProps;
}

export type RichType = keyof RichPropsByType;

// A discriminated union associates each component type with its own props.
export type RichContentConfig<K extends RichType = RichType> = {
  [P in K]: {
    id: string;
    type: P;
    afterRow: number;
    props: RichPropsByType[P];
  };
}[K];

// 2. Register its component. TypeScript enforces that every type has a component.
export const componentRegistry: { [P in RichType]: ComponentType<RichPropsByType[P]> } = {
  promotion: PromotionBanner
};
