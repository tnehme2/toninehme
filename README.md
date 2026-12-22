# Product Listing Page — interview practice

A small Next.js App Router / React / TypeScript application for the supplied PLP coding exercise. The visual layout follows the supplied wireframe: title, category selector, responsive product tiles, full-width blue promotion inside the grid, and progressive loading.

## Run locally

Requirements: Node.js 22.18+ (Node 24 works), npm, and internet access to install dependencies. From the folder containing package.json:

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The default source is **https://fakestoreapi.com/products**. No API key is required. The application loads the catalogue once, derives categories from the returned data, and keeps matching results in client memory.

### Optional offline practice

If the external API is unreachable, create a file named `.env.local` at the project root with:

```dotenv
NEXT_PUBLIC_PRODUCT_API_URL=/fixtures/products.json
```

Restart the development server. A visible notice identifies the practice data source. The fixture provides 20 synthetic mock products, four categories and a generic placeholder graphic—not actual Fake Store API data. To return to live mode, remove the variable and restart. For production, rebuild after changing the public environment variable. Never put credentials in NEXT_PUBLIC variables.

### Commands

```bash
npm run typecheck
npm test
npm run build
npm start
```

Optional browser tests (uses the deterministic fixture, not the public API):

```bash
npx playwright install chromium
npm run test:e2e
```

If a Linux machine needs Playwright browser dependencies, follow Playwright's installation output. The tests start/stop their own server on port 3001; free that port first. For a machine with a separate Chromium binary, set PLAYWRIGHT_CHROMIUM_EXECUTABLE to the binary path.

## Features

- Live Fake Store API with runtime validation, ID deduplication and loading/error/empty states.
- Reusable product cards (image, title, USD price, rating/count, demonstration-only Add to Cart button).
- Four columns on desktop (>=1024px), three on tablet (>=768px), two on mobile.
- Category selection and clear in place; resets progressive rendering.
- Intersection Observer loads four more products per batch, starting at 12; a manual button is also available.
- No duplicate cards, no fetch on each scroll and clear end-of-results indicator.
- Config-driven full-width rich component, responsive row placement and typed registry.
- Basic accessible labels, focus indicators, feedback and image error handling.

## Project layout

```text
app/                       Next.js App Router entry, global CSS
components/                Listing, grid, cards, filter, status and rich components
config/richContent.config.ts   Banner definitions and placement
hooks/                     Data loading, observer, responsive column count
lib/                       API service, catalogue and layout pure functions
types/                     Product and rich-content contracts
public/fixtures/            Optional synthetic data and placeholder
tests/catalog.test.mjs       Eight pure-function unit tests
tests/e2e/                  Browser integration tests
playwright.config.ts       Test runner config
IMPLEMENTATION_GUIDE.md    Architecture, explanations and practice plan
VALIDATION.md              Actual checks and environment limitations
```

## Move the banner

Edit only `config/richContent.config.ts`:

```ts
afterRow: 2
```

Change 2 to 1 (before the second product row) or 3 (before the fourth product row), then return to the page and scroll if necessary. Desktop row two = 8 tiles, tablet = 6, mobile = 4. The grid counts only product rows, not rich components. A banner is hidden when there are no products following its insertion position. If the row is completely revealed but later items are not yet shown, the banner may appear at the end of the current batch.

## Architecture and trade-offs

`ProductListing` fetches through `useProducts` -> `productService`. `Catalog` owns the category, visible count and demonstration feedback. Pure catalogue functions derive the matching list. `useInfiniteScroll` watches a bottom sentinel; it updates the count, bounded by the filtered total. `ProductGrid` passes the same responsive column count to its CSS Grid and pure `buildGridItems` layout function. Product items render as cards; rich items render via `RichContentRenderer` and the typed registry.

The assignment is intentionally small: no Redux, cart state, authentication, database, checkout, or additional backend. Client-side slicing is appropriate for the tiny mock catalogue; a production shop needs server-side filters/pagination and caching. CSS Grid is used directly rather than Tailwind to reduce dependencies. Plain lazy-loaded images permit externally supplied API image URLs without coupling to specific remote hosts; missing images display a fallback. Client fetch means the listing isn't server-rendered with populated product data.

React development Strict Mode can start, abort and restart the initial effect as a lifecycle diagnostic; requests are not triggered by filter or scroll changes. The mobile-first server snapshot is two columns, with the actual viewport count determined on hydration. The external API may return HTTP errors, rate limits, CORS/network errors or unexpected data; the UI shows an error and retry rather than silently substituting mock data. Currency is displayed as USD by assumption.

## AI tooling and interview recording

This is **practice code only**, generated with ChatGPT agentic coding assistance (planning, writing files, executing tests and reviewing/fixing code). See IMPLEMENTATION_GUIDE.md for explanation, real validation notes, suggested agent prompts and the 45-minute recording plan. The official recording must be your own continuous, unedited session, with screen and audio from initial planning to demonstration. Do not represent this practice implementation as having been produced during your recorded session.

## Known limitations

No shopping cart or order processing (not required), no URL-persisted filters, no production pagination or retries beyond manual retry, no comprehensive automated end-to-end coverage. The responsive grid is viewport-based (not a container-query grid). The sample configuration is trusted local code: unique IDs and positive row numbers are expected. Invalid row numbers are ignored. See VALIDATION.md for actual test results.

No private credentials, secrets, recording or remote repository are included in this ZIP.
