# Implementation and interview preparation guide

## 1. Data and separation of concerns

`types/product.ts` defines the API contract. A TypeScript interface alone doesn't validate JSON at runtime, so `lib/productService.ts` validates the unknown response via an explicit guard. The service checks the HTTP status, parses JSON and deduplicates by ID with a Map (first occurrence wins). The component never needs to understand network details. `useProducts` exposes a discriminated loading/success/error state and a retry operation. It aborts an obsolete request on cleanup so stale results cannot update the listing.

## 2. Filtering and display state

`components/ProductListing.tsx` renders the appropriate top-level state. The inner Catalog component owns the selected category (null means all) and visible count. Categories are derived from the fetched data using a Set and sort; the filtered list is memoized. Selection/clear updates both category and visible count in the same event, with no refresh or second API call.

Visible products are a slice from 0 to visibleCount. A repeated API ID is removed at the boundary, and stable React keys use the product ID. Increasing a count rather than appending products prevents overlaps. A mock Add to Cart click updates only a status announcement, not a cart.

## 3. Infinite scroll

`hooks/useInfiniteScroll.ts` observes a bottom div. A 150px bottom root margin reveals the next batch just before a normal scroll reaches the bottom. Callback disconnects itself after its first intersection; the effect is rearmed when the visible batch changes. This avoids repeated processing from queued callbacks and works when a tall viewport can show the sentinel immediately. The observer is cleaned up on filtering, target/count changes and unmount.

The state update uses a functional updater and Math.min to cap at the matching total. Once all products are visible, the sentinel is removed and hasMore becomes false. A manual reveal button works for keyboard users or older browsers without IntersectionObserver. No server pagination is simulated: the tiny dataset is fetched once and progressively rendered in the browser.

## 4. Rich product grid

The responsive hook subscribes to media queries using useSyncExternalStore. It returns one integer (4 desktop, 3 tablet, 2 mobile). The CSS grid template uses that exact count, avoiding mismatched JS/CSS breakpoints. The layout algorithm in lib/gridLayout.ts inserts a rich item after:

```ts
const index = config.afterRow * columns;
```

Index is a count of product tiles (not rendered grid children). Only complete product rows can trigger insertion. The layout builds a map from insertion index to configured components, then walks visible products exactly once. Components on the same row retain configuration order. A single grid displays the resulting product/rich item list; each rich item spans `grid-column: 1 / -1`. Changing the number of columns causes a recomputation; filtering naturally changes the matching product sequence and total. The banner disappears when there are no later matching products.

| Viewport | Columns | Row-two insertion |
| --- | ---: | ---: |
| Desktop | 4 | after product 8 |
| Tablet | 3 | after product 6 |
| Mobile | 2 | after product 4 |

Example: if electronics has five products, the row-two banner is hidden on desktop but appears on mobile after product four.

### Add a new rich component type

1. Define the component in components, e.g. `SectionHeader.tsx`.
2. Add its props to the RichContentProps interface:

```ts
sectionHeader: { heading: string };
```

3. Import the component and register it in RichContentRenderer.tsx:

```tsx
sectionHeader: config => <SectionHeader {...config.props} />,
```

4. Add an object to richContent.config.ts:

```ts
{
  id: "featured-heading",
  type: "sectionHeader",
  afterRow: 1,
  props: { heading: "Featured items" }
}
```

The mapped type enforces coverage: missing renderer or mismatched props is a TypeScript error. The generic renderer looks up the configured type in the registry while preserving the relation between type and props. No edits to ProductGrid, buildGridItems, CSS Grid placement or data fetching are needed. Give every config a stable unique ID.

## 5. Quick review of important files

| File | What to show during interview |
| --- | --- |
| app/page.tsx | Simple entry point; only delegates to ProductListing |
| lib/productService.ts | fetch, unknown-response validation, ID Map |
| hooks/useProducts.ts | abort cleanup and retry |
| components/ProductListing.tsx | derived categories/filter, reset, visible count |
| hooks/useInfiniteScroll.ts | intersection, cleanup, stop condition |
| hooks/useResponsiveColumns.ts | subscription to responsive column state |
| lib/gridLayout.ts | pure algorithm, row and edge cases |
| config/richContent.config.ts | change afterRow only |
| types/richContent.ts | discriminated config union |
| components/RichContentRenderer.tsx | type-safe extensible registry |
| app/globals.css | one CSS grid and rich full-width rule |

## 6. 45-minute official-session roadmap

Start the recording before planning or implementing. Verify microphone and screen capture first. Use a new repository and generate the work visibly; do not quietly copy the practice code and present it as newly generated.

- Minutes 0–3: Introduce yourself and explain the small-catalogue architecture and AI tooling.
- Minutes 3–7: Scaffold Next.js/React/TypeScript; create a Git repository and run the server.
- Minutes 7–15: Direct the AI to implement typed API/service, cards, grid and UI states. Review the data shape.
- Minutes 15–20: Implement category selection/clear; verify matching data and no refresh.
- Minutes 20–26: Implement Intersection Observer, bounded visible count, stable product IDs and cleanup.
- Minutes 26–34: Implement row-aware configuration and registry; validate on desktop/mobile.
- Minutes 34–40: Run tests/build, address issues, write README and commit.
- Minutes 40–45: Demonstrate all features and trade-offs. End the recording only when done.

Useful prompts to give the agent during your session:

1. “Propose a minimal typed App Router architecture for this assignment. Do not implement until I review.”
2. “Implement typed Fake Store API fetching, validation, loading/error/empty states and a reusable product tile. Keep data logic separate.”
3. “Implement local category filtering, clear, and intersection-observer progressive rendering. Reset count on category changes; never duplicate items.”
4. “Implement a configurable full-span banner using actual responsive product-row counts. Keep a typed component registry. Don't hardcode product indices, and describe edge cases.”
5. “Review the code against the brief. Run TypeScript and build checks, test the observer/filter/row positioning, and document verified limitations.”

## 7. Five-minute demo

1. Open the page with the live API working (or explain API failure and visibly enable the fixture if needed). Show images/title, price, rating and mock Add to Cart feedback.
2. Select one category; demonstrate clear and no refresh. Show the matching result counts.
3. Scroll to reveal new batches, then verify the end indicator and no duplicate IDs.
4. Resize from desktop to mobile; show banner after visual row two and full width. Change afterRow from 2 to 1 in the config, show result, restore.
5. Explain type-safe registry, one source of column count, bounded slice, future server pagination and known limitations. Show README and actual test output. Commit the code while still recording.

## 8. Manual acceptance checklist

- [ ] Live API product loading on your own machine
- [ ] All product tile fields and image/fallback visible
- [ ] Desktop/tablet/mobile and no horizontal overflow
- [ ] Category filter and clear, without page refresh
- [ ] Observer progressively reveals items and stops
- [ ] No duplicated product IDs
- [ ] Banner spans grid and follows correct visual row
- [ ] Config edit moves promotion without changing grid
- [ ] Loading, error, retry and empty states
- [ ] Typecheck and production build
- [ ] Repository and recording link accessible to interview panel, no secrets

## 9. Suggested interview answers

**Why fetch everything?**  The fake API catalogue is small, so fetching once avoids extra network requests. Large catalogues need server-side filtering and pagination.

**Why functional state updates?**  Multiple callbacks may occur before the next render, so calculating against the previous state avoids stale count updates.

**Why use a registry?**  Configuration identifies what to render; the grid only needs to know where to render it. The map ties valid component types to appropriate props.

**What if an API response is malformed?**  The service rejects invalid data, the hook transitions to error state, and the user can retry.

**What would you improve with more time?**  Cursor-based API pagination, server-side filtering, caching and request cancellation strategies, optimized remote images, broader browser/accessibility tests, URL-driven filter state, and analytic metrics for actual performance.
