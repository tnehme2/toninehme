# Practice development session and interview demonstration

Use this as a rehearsal outline. The official submission should reflect the real, uninterrupted recorded session — not a reenactment of work performed before the recording. Do not record credentials, tokens, or private repository information.

## 45-minute practice schedule

| Time | Focus |
| --- | --- |
| 0–3 min | Introduce yourself, AI tools and the requirements; turn on screen recording and microphone for the official session. |
| 3–8 min | Ask AI for an architecture and decision on data fetching; review types and the API shape. |
| 8–16 min | Scaffold Next.js, implement data fetch, validation, loading/empty/error states and ProductCard. |
| 16–23 min | Add responsive grid and controlled category filter. |
| 23–30 min | Implement visible-count paging and IntersectionObserver; check duplicate guard and stop condition. |
| 30–37 min | Implement typed registry, rich configuration and responsive insertion logic. |
| 37–40 min | Validate, correct any defects, run type checks; describe test trade-offs. |
| 40–45 min | Demonstrate the page and configuration changes, explain limitations and prepare submission. |

## Potential prompts for an AI coding assistant

These are ideas for prompts you could actually use during your session. Review each generated change yourself.

1. "Create a minimal Next.js App Router architecture for a PLP using React and TypeScript. Separate API functions, components, configuration and hooks. Keep it small enough for a 45-minute interview."
2. "Use Fake Store's products endpoint. Validate the API data, deduplicate IDs, support loading, empty and retry states, and cancel abandoned requests."
3. "Implement a reusable ProductCard and a responsive CSS Grid with four desktop columns. Use a controlled product-category filter."
4. "Implement IntersectionObserver to reveal 12 products initially and 4 more at a time. Stop after the last product and clean up the observer. Explain how duplicate callbacks are prevented."
5. "Insert a full-width promotional component after a configurable *product row*, not hardcoded product 8. Read the actual CSS grid column count. Use a typed component registry."
6. "Review edge cases: filtered catalogs smaller than the insertion boundary, viewport resize, rapid callbacks, duplicate IDs, empty API and failures. Add focused tests."

## Five-minute final demonstration

### 1. Introduction and page (45 seconds)

"My approach is to separate the data lifecycle, the catalog state and rendering. Fake Store API provides the catalog. For the small dataset, I fetch it once, validate the response, and use a reusable product card. Each card displays an image, title, price, rating and disabled Add to Cart button. The assignment does not require cart functionality."

### 2. Filtering and lazy rendering (60 seconds)

Select Electronics, show that the displayed cards and count change without page navigation, then clear the filter. Scroll toward the sentinel to demonstrate products being revealed progressively and the end-of-results message.

"I maintain a visible count rather than mutating a second product array. I deduplicate the original data by product ID and render a slice of the filtered results. An IntersectionObserver triggers the next batch. Once the visible count reaches the matching total, the observer is disconnected."

### 3. Rich grid and responsive behavior (90 seconds)

Show the banner after eight products in the desktop four-column view. Open `config/richContent.config.ts`, change `afterRow: 2` to `afterRow: 1`, save and show it after four products. Change it back. Resize to a two-column viewport and show it after four products; on one column it follows two.

"The position represents a product row, not a hardcoded product index. The grid reads the column count from CSS, then multiplies it by the configured row. Rich items occupy all columns. The grid converts products and rich content to a single ordered sequence, and the registry maps a configured type to the appropriate React component. A new type only requires a component, typed registry entry and configuration."

### 4. States and validation (45 seconds)

Show the loading/error/empty implementation and relevant test output. Explain only the tests you actually executed.

"I separate network state from displaying results. I handle an HTTP error, malformed data, empty responses and retry. I wrote focused tests for parsing, deduplication, row placement and browser behaviors."

### 5. Trade-offs (60 seconds)

"Because Fake Store's demo catalog is small, I fetch once and implement progressive rendering rather than pagination at the API. At production scale I would use server-side filtering and cursor pagination. This app does not implement cart functionality. The public API can fail, and image loading depends on the service. The configuration is local; a real CMS would require validation and editorial tooling."

## Submission rehearsal

Use Git locally; commit only the source, README, and relevant tests:

```bash
git init
git add .
git commit -m "Build responsive product listing page"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Create your own repository first and replace the placeholder URL. Use your normal Git credential manager and keep tokens out of code, screenshots, terminal output and the recording. Verify the interview panel can access the actual source code and the unedited recording with audio. Stop implementing when the recording ends.
