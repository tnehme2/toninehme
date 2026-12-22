import { createElement } from "react";
import { componentRegistry, type RichContentConfig, type RichPropsByType, type RichType } from "./registry";

export default function RichContent<K extends RichType>({ entry }: { entry: RichContentConfig<K> }) {
  // Explicit generic argument preserves the link between the registry key and its props.
  // React's JSX generic inference cannot express this indexed mapped type as directly.
  return createElement<RichPropsByType[K]>(componentRegistry[entry.type], entry.props);
}
