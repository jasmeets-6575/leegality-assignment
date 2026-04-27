# Leegality Frontend Engineer Assessment — Product Listing App

An Amazon-style product listing and detail application built with React, TypeScript, Zustand, and the DummyJSON Products API.

---

## Project Overview

This app provides a two-screen product browsing experience:

- **Product Listing Page** — a responsive grid of product cards with left-side filters (category, price range, brand), pagination, and live URL-synced filter state.
- **Product Detail Page** — a full-detail view with an image gallery, key product information, and a back button that restores the exact filter and pagination state the user came from.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 19 (functional components, hooks) |
| Language | TypeScript 5 (strict mode) |
| Build tool | Vite 6 |
| Routing | React Router v7 |
| State management | Zustand |
| Styling | Tailwind CSS v3 |
| HTTP | Native `fetch` (no third-party HTTP client) |

---

## Features Implemented

- Dynamic category filter fetched from the DummyJSON categories endpoint
- Price range filter (min / max) with invalid-range visual feedback
- Brand filter generated from unique brands in the currently fetched product set
- All three filters combined with AND logic
- Pagination resets to page 1 whenever any filter changes
- Filter and page state persisted in URL query parameters (shareable, bookmarkable, refresh-safe)
- Filter state preserved on back-navigation from the detail page
- Sliding pagination window with ellipsis and jump-to-first/last controls
- Loading and error states for every async operation
- Mobile-responsive layout with a collapsible filter panel and active-filter badge
- Product detail image gallery with thumbnail switcher
- Discount price calculation with savings callout on the detail page
- Empty state when no products match active filters

---

## API Endpoints Used

| Purpose | Endpoint |
|---|---|
| All products (initial load) | `GET https://dummyjson.com/products?limit=0` |
| Products by category | `GET https://dummyjson.com/products/category/{category}?limit=0` |
| All categories | `GET https://dummyjson.com/products/categories` |
| Single product detail | `GET https://dummyjson.com/products/{id}` |

`limit=0` is a documented DummyJSON feature that returns the entire collection. This is intentional — see the Filtering Approach section below.

---

## Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Production build
npm run build
```

The app will be available at `http://localhost:5173` by default.

**Requirements:** Node.js 18 or later.

---

## Folder Structure

```
src/
├── api/
│   └── productsApi.ts          # All DummyJSON fetch calls; no UI or store imports
│
├── store/
│   └── productsStore.ts        # Zustand store — all global state and actions
│
├── types/
│   └── productsTypes.ts        # TypeScript interfaces: Product, Category, Filters, StoreState
│
├── components/
│   ├── ErrorMessage.tsx        # Reusable error display with optional retry button
│   ├── Filters.tsx             # Category / price / brand filter panel
│   ├── Loading.tsx             # Spinner with optional message prop
│   ├── Pagination.tsx          # Sliding page-button control
│   ├── ProductCard.tsx         # Card + exported StarRating component
│   └── ProductGrid.tsx         # Responsive card grid with empty state
│
├── pages/
│   ├── ProductDetailPage.tsx   # Detail view with image gallery and back button
│   └── ProductListingPage.tsx  # Listing view — orchestrates all components
│
├── utils/
│   ├── filterProducts.ts       # Pure filter + brand-extraction functions
│   └── queryParams.ts          # URL <-> store filter serialisation helpers
│
├── App.tsx                     # Route definitions
└── main.tsx                    # React root mount (no Redux Provider)
```

---

## Zustand State Management Approach

A single Zustand store (`useProductsStore`) holds all product, filter, and pagination state. There is no Redux Provider, no `createSlice`, and no `createAsyncThunk`.

**Store state:**

```
allProducts      — full unfiltered set for the active category
products         — visible page of products after filtering
selectedProduct  — full product object for the detail page
categories       — available category list from the API
filters          — { category, minPrice, maxPrice, brands }
page / limit     — current page and items-per-page
total            — raw API total (informational)
filteredTotal    — count of products matching current filters (drives pagination)
loading          — boolean for list/category fetch
detailLoading    — boolean for single-product fetch
categoriesLoading
error / detailError
```

**Key actions:**

| Action | What it does |
|---|---|
| `fetchProducts(category)` | Fetches all products (limit=0), then calls `applyFiltersAndPagination` |
| `fetchCategories()` | Populates the category dropdown |
| `fetchProductById(id)` | Fetches a single product for the detail page |
| `setCategory / setMinPrice / setMaxPrice / setBrands / toggleBrand` | Mutates filters, resets page to 1, calls `applyFiltersAndPagination` |
| `clearFilters` | Resets all filters and page, calls `applyFiltersAndPagination` |
| `setPage` | Updates page, calls `applyFiltersAndPagination` |
| `initializeFiltersFromQuery` | Hydrates filter + page from URL on mount (no recompute — allProducts is empty) |
| `applyFiltersAndPagination` | Core helper: runs `filterProducts`, clamps page, writes `products` + `filteredTotal` atomically |

**Why `applyFiltersAndPagination` is key:**

Instead of scattered `useEffect` chains keeping derived state in sync, every filter and page action calls this single helper after mutating state. It reads `allProducts`, `filters`, `page`, and `limit` from `get()`, then writes `products`, `filteredTotal`, and `page` back atomically via `set()`. This prevents any momentary inconsistency between pagination and filtered results.

**Component usage pattern:**

```tsx
const products = useProductsStore((s) => s.products);
const setCategory = useProductsStore((s) => s.setCategory);
```

---

## Filtering Approach

**Why fetch all products upfront (`limit=0`)?**

DummyJSON does not support combined server-side filtering by category + price + brand in a single request. Fetching the entire category set once and storing it in `allProducts` allows all subsequent price-range and brand filters to run client-side with no extra network requests. This also enables accurate `filteredTotal` counts for pagination.

**Filter combination logic (`filterProducts.ts`):**

All active filters are applied with AND logic:
1. **Category** — handled at the API level; `allProducts` already contains only that category's items.
2. **minPrice / maxPrice** — `product.price >= minPrice` and `product.price <= maxPrice`.
3. **Brands** — at least one selected brand must match (within-group OR, cross-group AND).

The function is pure and has no side effects, making it independently testable.

---

## URL Query Parameter Persistence

Filter and pagination state is mirrored to the URL on every change using React Router's `setSearchParams` with `replace: true` (no extra browser history entries).

**Example URL:**
```
/?category=smartphones&minPrice=100&maxPrice=1000&brands=Apple,Samsung&page=2
```

**Serialisation rules (`queryParams.ts`):**
- `brands` stored as comma-separated string, parsed back to `string[]`
- `page` omitted when it equals 1 (clean default URL)
- Empty / default values omitted entirely

**Why this matters:**
- Refreshing the page restores the exact filter state
- Filtered views can be shared as links
- Back button on the detail page restores the listing URL from React Router navigation state

**Three-effect pattern in `ProductListingPage`** prevents infinite loops:
- **Effect A** — runs once on mount: reads URL → initialises store → fetches categories + products
- **Effect B** — watches `filters.category`: re-fetches when category changes; skips first render via `useRef`
- **Effect C** — watches filter/page state: syncs store → URL with `replace: true`; URL changes never flow back into the store

---

## Assumptions Made

1. DummyJSON's `limit=0` behaviour (return all items) is stable for the product and category endpoints.
2. Product `brand` fields from the API are trustworthy strings; missing brands are safely skipped by `extractUniqueBrands`.
3. The maximum realistic product count per category on DummyJSON is small enough (< 500) that fetching all at once is acceptable. A real production app would need server-side combined filtering.
4. Ratings are on a 0–5 scale; `discountPercentage` is between 0 and 100.
5. The categories endpoint returns objects with `{ slug, name, url }` fields.

---

## Architectural Decisions

**Zustand over Redux Toolkit**

Zustand provides the same guarantees (single global store, predictable state, selector-based subscriptions) with significantly less boilerplate. There is no Provider, no `createSlice`, and no `createAsyncThunk`. Async actions are plain `async` functions inside the store creator. The result is easier to read, trace, and extend.

**`allProducts` + client-side filtering**

Server-side brand/price filtering is not available from DummyJSON. The full category set is fetched once and stored; all subsequent filter changes are instant and require no additional network calls. `filteredTotal` is always accurate because it reflects the actual filtered count, not the raw API total.

**`applyFiltersAndPagination` — atomic derived-state helper**

Every filter and page action calls this single helper, which reads from `get()` and writes via `set()`. Because Zustand's `set` is synchronous, `get()` immediately reflects the mutation made just before the call. This eliminates the possibility of derived state getting out of sync.

**URL params as the source of truth on mount**

On first load, the URL is parsed and used to initialise the store before any fetch begins. This makes the app refresh-safe and allows shared / bookmarked filter URLs to work correctly without extra logic.

**Filter preservation via React Router navigation state**

When a `ProductCard` navigates to `/product/:id`, it stores the current listing URL (path + search params) in React Router's `state`. The detail page reads this for its back button, so the user returns to the exact filtered and paginated view they left. Direct links to the detail page fall back gracefully to `'/'`.

**`StarRating` as a named export from `ProductCard.tsx`**

Shared between card and detail page from a single source, keeping rating rendering consistent without an extra file.

---

## Improvements Possible With More Time

- **Debounce price range inputs** — a 300 ms debounce would reduce unnecessary re-filters on each keystroke.
- **Virtualised product grid** — `react-window` or `react-virtual` for categories with hundreds of items.
- **Server-side combined filtering** — if the API supported it, eliminates the `limit=0` fetch and scales to arbitrarily large catalogues.
- **Skeleton loaders** — replace the full-screen spinner with per-card skeleton placeholders.
- **Persistent filter history** — store recent filter combinations in `localStorage` as quick-apply suggestions.
- **Accessibility audit** — ARIA live regions for filter result count announcements, full keyboard navigation through the filter panel, colour contrast audit.
- **Unit tests** — `filterProducts.ts` and `queryParams.ts` are pure functions well-suited to `vitest` unit tests; the Zustand store can be tested by calling actions directly and asserting on `getState()`.
- **CI pipeline** — GitHub Actions workflow running `tsc --noEmit` + ESLint + vitest on every pull request.

---

## Submission Notes

- **Zustand** is used as the single global state manager for all product, filter, and pagination state. There are no Redux dependencies.
- **Filters are persisted in URL query parameters** so that refreshing, sharing, or bookmarking a filtered view works correctly.
- **Product details are fetched using route params** — `useParams` reads the `:id`, the store fetches from `/products/{id}`, and the result is displayed without any prop drilling.
- **Filtering logic is separated from UI components** — `filterProducts.ts` is a pure function that has no knowledge of the store or React.
- **All API calls are abstracted inside `src/api/productsApi.ts`** — no `fetch` calls exist inside components or the store beyond what goes through this layer.
