import { useMemo } from 'react';
import { useProductsStore } from '../store/productsStore';
import { extractUniqueBrands } from '../utils/filterProducts';

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
    {children}
  </h3>
);

const Divider = () => <div className="border-t border-gray-100 my-5" />;

const Filters = () => {
  const categories = useProductsStore((s) => s.categories);
  const allProducts = useProductsStore((s) => s.allProducts);
  const filters = useProductsStore((s) => s.filters);
  const categoriesLoading = useProductsStore((s) => s.categoriesLoading);
  const setCategory = useProductsStore((s) => s.setCategory);
  const setMinPrice = useProductsStore((s) => s.setMinPrice);
  const setMaxPrice = useProductsStore((s) => s.setMaxPrice);
  const toggleBrand = useProductsStore((s) => s.toggleBrand);
  const clearFilters = useProductsStore((s) => s.clearFilters);

  const brands = useMemo(() => extractUniqueBrands(allProducts), [allProducts]);

  const hasActiveFilters =
    filters.category !== '' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.brands.length > 0;

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      setMinPrice('');
    } else {
      const num = Number(val);
      if (!isNaN(num) && num >= 0) setMinPrice(num);
    }
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      setMaxPrice('');
    } else {
      const num = Number(val);
      if (!isNaN(num) && num >= 0) setMaxPrice(num);
    }
  };

  const isPriceInvalid =
    filters.minPrice !== '' &&
    filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice);

  return (
    <aside className="w-full">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-bold text-gray-800">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-blue-600 hover:text-blue-800 font-semibold
                       hover:underline transition-colors focus:outline-none"
          >
            Clear all
          </button>
        )}
      </div>

      <section>
        <SectionHeading>Category</SectionHeading>
        {categoriesLoading ? (
          <div className="h-9 bg-gray-100 rounded-lg animate-pulse" />
        ) : (
          <div className="relative">
            <select
              value={filters.category}
              onChange={handleCategoryChange}
              className="w-full text-sm border border-gray-200 rounded-lg pl-3 pr-8 py-2
                         bg-white text-gray-700 focus:outline-none focus:ring-2
                         focus:ring-blue-500 focus:border-transparent cursor-pointer
                         appearance-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            {/* pointer-events-none so it doesn't block clicks on the select */}
            <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        )}
      </section>

      <Divider />

      <section>
        <SectionHeading>Price Range</SectionHeading>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs
                             pointer-events-none select-none">$</span>
            <label className="sr-only" htmlFor="filter-min-price">Minimum price</label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="Min"
              value={filters.minPrice === '' ? '' : filters.minPrice}
              onChange={handleMinPriceChange}
              className={`w-full pl-6 pr-2 py-2 text-sm border rounded-lg
                          focus:outline-none focus:ring-2 focus:ring-blue-500
                          focus:border-transparent placeholder-gray-300
                          ${isPriceInvalid ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
            />
          </div>

          <span className="text-gray-300 text-sm flex-shrink-0 select-none">–</span>

          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs
                             pointer-events-none select-none">$</span>
            <label className="sr-only" htmlFor="filter-max-price">Maximum price</label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="Max"
              value={filters.maxPrice === '' ? '' : filters.maxPrice}
              onChange={handleMaxPriceChange}
              className={`w-full pl-6 pr-2 py-2 text-sm border rounded-lg
                          focus:outline-none focus:ring-2 focus:ring-blue-500
                          focus:border-transparent placeholder-gray-300
                          ${isPriceInvalid ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
            />
          </div>
        </div>

        {isPriceInvalid && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd" />
            </svg>
            Min price cannot exceed max
          </p>
        )}
      </section>

      {brands.length > 0 && (
        <>
          <Divider />
          <section>
            <SectionHeading>Brand</SectionHeading>
            <ul className="space-y-1.5 max-h-52 overflow-y-auto pr-1" aria-label="Brand filter options">
              {brands.map((brand) => {
                const checked = filters.brands.includes(brand);
                return (
                  <li key={brand}>
                    <label className="flex items-center gap-2.5 cursor-pointer group py-0.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBrand(brand)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600
                                   focus:ring-blue-500 cursor-pointer flex-shrink-0"
                      />
                      <span className={`text-sm leading-none select-none transition-colors
                        ${checked ? 'text-gray-900 font-semibold' : 'text-gray-500 group-hover:text-gray-800'}`}>
                        {brand}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {filters.brands.length > 0 && (
              <p className="mt-2 text-xs text-blue-600 font-medium">
                {filters.brands.length} brand{filters.brands.length > 1 ? 's' : ''} selected
              </p>
            )}
          </section>
        </>
      )}

      {/* Shown when active filters exist but no brand list is visible */}
      {hasActiveFilters && brands.length === 0 && (
        <>
          <Divider />
          <button
            onClick={clearFilters}
            className="w-full py-2 text-sm text-gray-600 border border-gray-200
                       rounded-lg hover:bg-gray-50 hover:border-gray-300
                       transition-colors font-medium focus:outline-none
                       focus:ring-2 focus:ring-blue-500"
          >
            Clear Filters
          </button>
        </>
      )}
    </aside>
  );
};

export default Filters;
