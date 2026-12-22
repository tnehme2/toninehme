// Add a new entry here when introducing a rich content type.
export interface RichContentProps {
  promotionalBanner: {
    title: string;
    description: string;
  };
}

// Discriminated union: each type requires its corresponding props.
export type RichContentType = keyof RichContentProps;
export type RichContentConfig<K extends RichContentType = RichContentType> = {
  [P in K]: {
    id: string;
    type: P;
    afterRow: number;
    props: RichContentProps[P];
  }
}[K];
