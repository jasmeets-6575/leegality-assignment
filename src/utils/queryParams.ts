import type { ProductsFilters } from '../types/productsTypes';

export interface ParsedProductsQueryParams {
  filters: ProductsFilters;
  page: number;
}

// Returns a valid positive number from a query param, or '' if missing/invalid
function parsePrice(raw: string | null): number | '' {
  if (!raw || raw.trim() === '') return '';
  const n = Number(raw);
  return isNaN(n) || n < 0 ? '' : n;
}

export function parseProductsQueryParams(search: string): ParsedProductsQueryParams {
  const params = new URLSearchParams(search);

  const pageParam = Number(params.get('page'));
  const page = Number.isFinite(pageParam) && pageParam >= 1 ? Math.floor(pageParam) : 1;

  const brandsParam = params.get('brands');
  const brands = brandsParam ? brandsParam.split(',').map((b) => b.trim()).filter(Boolean) : [];

  return {
    filters: {
      category: params.get('category') ?? '',
      minPrice: parsePrice(params.get('minPrice')),
      maxPrice: parsePrice(params.get('maxPrice')),
      brands,
    },
    page,
  };
}

// Only writes non-default values so the URL stays clean
export function buildProductsQueryParams(filters: ProductsFilters, page: number): Record<string, string> {
  const params: Record<string, string> = {};

  if (filters.category) params.category = filters.category;
  if (filters.brands.length > 0) params.brands = filters.brands.join(',');
  if (filters.minPrice !== '') params.minPrice = String(filters.minPrice);
  if (filters.maxPrice !== '') params.maxPrice = String(filters.maxPrice);
  if (page > 1) params.page = String(page);

  return params;
}
