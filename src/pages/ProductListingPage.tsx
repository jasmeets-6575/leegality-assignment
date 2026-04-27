import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProductsStore } from '../store/productsStore';
import {
  parseProductsQueryParams,
  buildProductsQueryParams,
} from '../utils/queryParams';
import Filters from '../components/Filters';
import ProductGrid from '../components/ProductGrid';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const ProductListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useProductsStore((s) => s.products);
  const filteredTotal = useProductsStore((s) => s.filteredTotal);
  const total = useProductsStore((s) => s.total);
  const filters = useProductsStore((s) => s.filters);
  const page = useProductsStore((s) => s.page);
  const limit = useProductsStore((s) => s.limit);
  const loading = useProductsStore((s) => s.loading);
  const error = useProductsStore((s) => s.error);
  const fetchProducts = useProductsStore((s) => s.fetchProducts);
  const fetchCategories = useProductsStore((s) => s.fetchCategories);
  const initializeFiltersFromQuery = useProductsStore((s) => s.initializeFiltersFromQuery);

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const parsed = parseProductsQueryParams(searchParams.toString());
    initializeFiltersFromQuery(parsed);
    void fetchCategories();
    void fetchProducts(parsed.filters.category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchProducts(filters.category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category]);

  useEffect(() => {
    setSearchParams(buildProductsQueryParams(filters, page), { replace: true });
  }, [filters, page, setSearchParams]);

  const handleRetry = () => void fetchProducts(filters.category);

  // Category is API-level; price & brand are client-side — only the latter affect filteredTotal
  const isClientFiltered =
    filters.minPrice !== '' || filters.maxPrice !== '' || filters.brands.length > 0;

  const displayTotal = isClientFiltered ? filteredTotal : total;
  const start = filteredTotal > 0 ? (page - 1) * limit + 1 : 0;
  const end = Math.min(page * limit, filteredTotal);

  const activeFilterCount =
    (filters.category !== '' ? 1 : 0) +
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    filters.brands.length;

  const pageHeading = filters.category
    ? filters.category.charAt(0).toUpperCase() +
      filters.category.slice(1).replace(/-/g, ' ')
    : 'All Products';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="text-base font-bold text-gray-900 tracking-tight">ShopCo</span>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900">{pageHeading}</h1>
            {!loading && !error && (
              <p className="text-sm text-gray-500">
                {filteredTotal === 0
                  ? 'No products match your filters'
                  : (
                    <>
                      Showing{' '}
                      <span className="font-semibold text-gray-700">{start}–{end}</span>
                      {' '}of{' '}
                      <span className="font-semibold text-gray-700">{displayTotal}</span>
                      {isClientFiltered && total !== filteredTotal && (
                        <span className="text-gray-400"> (filtered from {total})</span>
                      )}
                    </>
                  )}
              </p>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-6 items-start">
          <div className="hidden md:block w-60 flex-shrink-0">
            <div className="bg-white border border-gray-200 rounded-xl p-5 sticky top-[57px]">
              <Filters />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            {/* Mobile filter toggle */}
            <div className="md:hidden mb-4">
              <button
                onClick={() => setIsMobileFiltersOpen((prev) => !prev)}
                aria-expanded={isMobileFiltersOpen}
                aria-controls="mobile-filters"
                className="w-full flex items-center justify-between bg-white border
                           border-gray-200 rounded-xl px-4 py-3 text-sm font-medium
                           text-gray-700 hover:bg-gray-50 transition-colors
                           focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M11 12h2" />
                  </svg>
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="inline-flex items-center justify-center w-5 h-5
                                     rounded-full bg-blue-600 text-white text-[10px] font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </span>
                <svg
                  className={`w-4 h-4 text-gray-400 transition-transform duration-200
                              ${isMobileFiltersOpen ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isMobileFiltersOpen && (
                <div id="mobile-filters"
                  className="mt-2 bg-white border border-gray-200 rounded-xl p-5">
                  <Filters />
                </div>
              )}
            </div>

            {loading ? (
              <Loading message="Loading products…" />
            ) : error ? (
              <ErrorMessage message={error} onRetry={handleRetry} />
            ) : (
              <>
                <ProductGrid products={products} />
                <Pagination />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductListingPage;
