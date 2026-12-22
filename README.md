# Product Listing Page — Next.js / React / TypeScript

A standalone **practice project** for the agentic-AI product-listing-page interview. It follows the supplied wireframe: page heading, category dropdown, four desktop columns, a full-width promotional component after the second product row, more product tiles, and a progressive-loading control. On narrower screens the same banner moves to the correct product-row boundary.

This project is a rehearsal aid, not a recording of the official assignment. During the official session, follow the panel's rules, record the entire development process, disclose the AI assistance you actually use, and submit the repository corresponding to that recording.

## 1. Local setup

Prerequisites: Node.js 20.9+ (Node 22 LTS recommended), npm, and internet access to the Fake Store API.

Extract the ZIP, then open the `product-listing-page` folder in your terminal or IDE.

```bash
npm ci
npm run dev
```

Open **http://localhost:3000**.

No API key, database, account, or environment variable is required. This project uses the real, public [Fake Store API](https://fakestoreapi.com/products) by default.

### Other useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server with Fast Refresh. |
| `npm run typecheck` | Verify TypeScript strict-mode types. |
| `npm test` | Run deterministic unit tests for data parsing, filtering, batches and rich-grid placement. |
| `npm run build` | Compile a production build. |
| `npm run start` | Run that production build at localhost:3000. |
| `npm run validate` | Run type checks, unit tests, and the production build in sequence. |
| `npx playwright install chromium` | Install a browser for optional end-to-end tests. |
| `npm run test:e2e` | Start the production server and test behavior in Chromium (run `npm run build` first; stop any other server using port 3000). |

If you already have an installed Chromium and need to use it for Playwright, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path. This is optional.

## 2. Requirements checklist

| Requirement | Implementation |
| --- | --- |
| Next.js / React / TypeScript | Next.js App Router, React client components, strict TypeScript, and JavaScript tooling in `next.config.mjs`. |
| Fake Store API | One logical GET of `https://fakestoreapi.com/products` per successful catalog load, with HTTP checking, schema validation, timeout, retry, and cancellation. |
| Responsive CSS Grid | 4 desktop, 3 tablet, 2 small tablet, 1 mobile column via CSS breakpoints. |
| Reusable product tile | Image, title, USD price, stars / numeric rating / review count, and an Add to Cart button. |
| Filter and clear | Select a category or restore All categories without navigation or a page reload. |
| Infinite scroll | First 12 products, then batches of 4 as the sentinel intersects the viewport margin. |
| No duplicate products | Deduplicate by API product ID and use a stable product ID as the React key. Slice the filtered array rather than appending duplicate results. |
| Stop loading | `hasMore = visibleProducts.length < total`; disconnect the observer and display an end-of-results message. |
| Rich content | A full-width promotional banner inserted after a configurable product row. |
| Extensibility | Discriminated configuration type and typed component registry; the grid does not import individual banner types. |
| Loading / empty / error states | Visible and accessible messaging; retry on API error. |
| Validation | Type checking, unit tests, E2E tests, a manual demonstration checklist, and documented trade-offs. |

## 3. Project structure

```text
product-listing-page/
├── app/
│   ├── layout.tsx                   # Shared page layout and metadata (server)
│   ├── page.tsx                     # Home route (server)
│   └── globals.css                  # Responsive grid + wireframe-inspired styles
├── components/
│   ├── ProductListing.tsx          # Catalog orchestration / state
│   ├── ProductGrid.tsx             # Map mixed grid items into JSX
│   ├── ProductCard.tsx             # Reusable product tile
│   ├── CategoryFilter.tsx          # Controlled select and clear button
│   ├── CatalogStates.tsx            # Loading / error / empty branches
│   └── rich-content/
│       ├── PromotionBanner.tsx     # One example of a rich component
│       ├── registry.ts              # Typed component registry
│       └── RichContent.tsx          # Resolve the configured component
├── config/
│   └── richContent.config.ts        # Banner type, position and content
├── hooks/
│   ├── useProducts.ts               # Fetch lifecycle and retry
│   ├── useGridColumns.ts            # Read CSS-driven column count
│   └── useInfiniteScroll.ts         # IntersectionObserver lifecycle
├── lib/
│   ├── products.ts                 # API parsing, filtering, paging helpers
│   └── grid.ts                     # Pure rich-row insertion function
├── types/
│   └── product.ts                   # API product interface
├── tests/
│   ├── fixtures.ts                  # Synthetic catalog for tests only
│   ├── unit/                        # Pure data and grid tests
│   └── e2e/                         # Playwright browser scenarios
├── next.config.mjs                  # Next.js configuration (JavaScript)
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── PRACTICE_SESSION.md             # Rehearsal timing, AI prompts and demo script
├── VALIDATION.md                   # Test and live-smoke-check results
└── README.md
```

## 4. Architecture and data flow

```text
app/page.tsx
      |
      v
ProductListing ---> useProducts ---> Fake Store API /products
      |                                 |
      |                            validate response
      |                            deduplicate by ID
      v
Catalog
  |-- CategoryFilter   ----> selected category
  |-- derive matchingProducts from full catalog
  |-- slice matchingProducts by visibleCount (initial 12)
  |-- ProductGrid -------> buildGridItems(products, columns, total, config)
  |     |                    ^                           |
  |     |               CSS column count                 v
  |     |-- ProductCard                         componentRegistry
  |     |-- RichContent -------------------------------> PromotionBanner
  |
  |-- sentinel / load-more button -> useInfiniteScroll -> next visibleCount
```

The route and layout are server components by default. The catalog uses client components because category selection, browser observers, state, and image error handling require browser APIs. There is no global store because a single page owns the catalog's state.

### A. Data fetching and product interface

The `Product` interface models `id`, `title`, `price`, `description`, `category`, `image`, and the nested `rating` object.

`useProducts` is responsible for the fetch lifecycle. It calls `fetchProducts` from `lib/products.ts`. The helper checks `response.ok`, parses the JSON as unknown data, validates its shape before using it, and removes repeated IDs with a Set. The hook uses AbortController during cleanup and times out after 12 seconds. An active flag prevents an abandoned response from overwriting current state.

The product API documents a limit parameter but does not supply the conventional offset/page-style pagination needed for this exercise. The sample catalog is small (20 products observed during practice). Fetching the full catalog once makes filters, deduplication, and stopping simple. Infinite scrolling progressively mounts tiles from the existing records; it is not server-side pagination. React Strict Mode can start an extra effect/request in development and abort it during cleanup.

### B. Category filter

Categories are derived from the returned products rather than hardcoded. The dropdown's value is controlled by React. Selecting a category updates one view-state object containing the selected category and the visible count; the count resets to 12 atomically.

`filterProducts` derives matching items from the cached catalog; choosing All categories or pressing Clear filter selects the empty-string sentinel and returns every product. No page refresh or extra API call is necessary. React's `useMemo` avoids deriving the same arrays on unrelated renders.

### C. Infinite scrolling

The page initially reveals 12 products using `matchingProducts.slice(0, visibleCount)`. The observer watches the sentinel below the grid using a 180px root margin, so the next four products are revealed just before the user reaches the end.

The observer disconnects after one intersection and reconnects after the new batch is rendered. Cleanup disconnects it on changes and unmount. The state updater rejects old-filter or already-revealed-batch callbacks. The next count is clamped to the total. Products are never appended to a second mutable array; slicing plus ID deduplication prevents duplicates. When all matching products are rendered, the observer stops. A keyboard-accessible manual button is also available when the browser lacks IntersectionObserver.

At a very tall viewport the sentinel can already be near the screen edge, which may automatically reveal multiple batches. This is expected.

### D. Responsive grid and real row insertion

CSS defines the number of columns:

| Viewport | Columns | Banner after row 2 |
| --- | ---: | ---: |
| 1024px and wider | 4 | After product 8 |
| 768–1023px | 3 | After product 6 |
| 480–767px | 2 | After product 4 |
| Under 480px | 1 | After product 2 |

The grid's CSS custom property `--grid-columns` is the single source of truth. `useGridColumns` reads it with `getComputedStyle` and remeasures with ResizeObserver and a resize event. This avoids maintaining duplicate breakpoints in TypeScript.

The pure `buildGridItems` function computes each insertion boundary:

```ts
const index = entry.afterRow * columnCount;
```

For a desktop grid, row 2 is index 8 (one-based count of completed products). The function emits product 8 followed by the rich item; CSS `grid-column: 1 / -1` makes that item span the full grid. Product 9 starts on the next row. Multiple configured banners refer to product rows **only**, not to preceding rich content rows.

A banner whose boundary has not been revealed is postponed. If there are no matching products after the boundary, the banner is intentionally omitted rather than ending a short filtered list with a promotional row. For example, an electronics filter with six results cannot support a banner after row 2 on desktop, but can on a three-column layout only if more than six matching items exist. It can appear on one- or two-column layouts.

### E. Configuration and component registry

Open `config/richContent.config.ts`:

```ts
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
```

During the demo, change `afterRow: 2` to `afterRow: 1` and save. On desktop it moves from after eight tiles to after four. Change it back to 2. Neither `ProductGrid` nor `buildGridItems` needs editing. You can also modify the title and description in configuration.

The registry maps a type to a React component and its props. To introduce another component type:

1. Create `components/rich-content/SectionHeader.tsx`:

```tsx
export interface SectionHeaderProps {
  heading: string;
}

export default function SectionHeader({ heading }: SectionHeaderProps) {
  return <section><h2>{heading}</h2></section>;
}
```

2. In `registry.ts`, import the new component and its props. Add `sectionHeader: SectionHeaderProps` to `RichPropsByType`, and `sectionHeader: SectionHeader` to `componentRegistry`.
3. Add a configuration item:

```ts
{
  id: "new-section",
  type: "sectionHeader",
  afterRow: 3,
  props: { heading: "More favorites" }
}
```

The generic RichContent renderer uses React's `createElement` to instantiate a component with the corresponding typed props. Missing component registry entries or mismatched props are caught by TypeScript. The core grid renderer stays unchanged. Only the promotion component ships in this practice assignment, as required.

### F. Usability and performance

- Image containers use a stable height and `object-fit: contain`. Next Image renders remote API images directly (`unoptimized`) with lazy loading; this avoids unnecessary proxying or image optimization for the tiny demo catalog.
- Images that fail to load display a fallback. Product titles are clipped visually to two lines but remain full accessible text.
- Prices consistently use USD for this example; the API provides a numeric price with no currency field.
- Rating includes both visual stars and an accessible numeric score/count.
- Stable React keys preserve product identity as rich items move. ProductCard is memoized.
- Native labeled select, keyboard focus indicators, role/status feedback, and a manual load button support basic accessibility.
- Cart operations are explicitly out of scope: the Add to Cart button is visible but disabled. No fake cart or misleading success action is provided.

## 5. Validation checklist

Use desktop responsive mode and resize to exercise the same page at 1280, 900, 600, and 390px widths.

| Scenario | Expected |
| --- | --- |
| Open the page | Loading state, then actual product cards and category options. |
| Desktop grid | Four columns, promo banner after eight products and full width. |
| Select electronics | Electronics only; count updates; no refresh. |
| Clear filter | All products and initial display count restored (unless sentinel immediately intersects). |
| Scroll toward bottom | 12 → 16 → 20 for a 20-item catalog; no duplicate IDs. |
| Scroll after last batch | End message; no more loading. |
| Resize while the banner is visible | 4/3/2/1 columns, banner after 8/6/4/2 products respectively. |
| Short filtered catalog | Banner hidden if no additional matching product follows its configured row. |
| Change afterRow to 1 | Banner moves after first product row without grid code changes. |
| Disable network / block API | Error message after failed or timed-out request; Retry available. |
| Empty API response | "No products found" state. |
| Keyboard access | Tab to filter and clear; manual load button is available while more results exist. |

See [VALIDATION.md](VALIDATION.md) for the executed checks and results.

The unit and E2E tests use synthetic data so they do not depend on the upstream API's availability or catalog changing. The website itself always uses the real API. A live API smoke test should be done before the official recording.

## 6. AI tools and engineering review

This practice codebase was generated with ChatGPT acting as a coding assistant. Its work included interpreting the wireframe, designing the component and hook boundaries, implementing the code, adding validation, and reviewing runtime and type issues. Engineering decisions include client-side batches for the small fixed dataset, using CSS column count rather than a hardcoded eight-product insertion, and separating registry/config from the pure grid transformation.

See [PRACTICE_SESSION.md](PRACTICE_SESSION.md) for a 45-minute rehearsal plan and five-minute demonstration outline.

For the official session use the AI tools you choose, show your real prompts and revisions, and explain which suggestions you accepted or rejected. Do not represent the pre-built practice code as code created during a continuous official recording.

## 7. Known limitations and trade-offs

- The API is a public demonstration service; there is no availability guarantee. A network or CORS failure is surfaced to the user, not silently replaced with mock data.
- The entire catalog is downloaded up front; only the tiles render incrementally. A production retailer should use server-side filtering and cursor pagination (or appropriate offset pagination), query caching, and virtualized lists when justified.
- Direct image rendering assumes Fake Store's current HTTPS image host and /img/ path; unexpected paths show a fallback.
- No shopping cart or checkout, accounts, search, sorting, persistent filters, URL synchronization, or actual promotional link interactions.
- No full accessibility audit, device matrix, visual-regression suite, performance budget, or production observability.
- Currency is an assumed USD display choice because the API does not expose a currency code.
- Banners may be hidden for categories with too few results, so they never break a row or trail the final product.
- The component-based architecture is intentionally small. A real CMS configuration would need server-side schema validation, editorial preview, and feature governance.

## 8. Sources

- Fake Store API: https://fakestoreapi.com/
- API repository and API examples: https://github.com/keikaavousi/fake-store-api
- Product endpoint: https://fakestoreapi.com/products
- Next.js: https://nextjs.org/docs
- React: https://react.dev/
- Intersection Observer: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
