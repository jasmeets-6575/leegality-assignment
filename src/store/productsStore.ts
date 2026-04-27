import { create } from 'zustand';
import {
  getProducts,
  getCategories,
  getProductsByCategory,
  getProductById,
} from '../api/productsApi';
import { filterProducts } from '../utils/filterProducts';
import type {
  ProductsFilters,
  ProductsStoreState,
} from '../types/productsTypes';

export const initialFilters: ProductsFilters = {
  category: '',
  minPrice: '',
  maxPrice: '',
  brands: [],
};

const ITEMS_PER_PAGE = 12;

export const useProductsStore = create<ProductsStoreState>((set, get) => ({
  allProducts: [],
  products: [],
  selectedProduct: null,
  categories: [],
  filters: { ...initialFilters },
  page: 1,
  limit: ITEMS_PER_PAGE,
  total: 0,
  filteredTotal: 0,
  loading: false,
  detailLoading: false,
  categoriesLoading: false,
  error: null,
  detailError: null,

  // Runs after every filter/page 
  applyFiltersAndPagination: () => {
    const { allProducts, filters, page, limit } = get();
    const filtered = filterProducts(allProducts, filters);
    const filteredTotal = filtered.length;
    const maxPage = Math.max(1, Math.ceil(filteredTotal / limit));
    const safePage = Math.min(page, maxPage);
    const start = (safePage - 1) * limit;
    set({
      products: filtered.slice(start, start + limit),
      filteredTotal,
      page: safePage,
    });
  },

  fetchProducts: async (category: string) => {
    set({ loading: true, error: null });
    try {
      const response = category
        ? await getProductsByCategory(category, 0, 0)
        : await getProducts(0, 0);
      set({ allProducts: response.products, total: response.total, loading: false });
      get().applyFiltersAndPagination();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch products';
      set({ loading: false, error: message, products: [], allProducts: [], filteredTotal: 0 });
    }
  },

  fetchCategories: async () => {
    set({ categoriesLoading: true });
    try {
      const categories = await getCategories();
      set({ categories, categoriesLoading: false });
    } catch {
      set({ categoriesLoading: false });
    }
  },

  fetchProductById: async (id: string | number) => {
    set({ detailLoading: true, detailError: null, selectedProduct: null });
    try {
      const product = await getProductById(id);
      set({ selectedProduct: product, detailLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch product';
      set({ detailLoading: false, detailError: message });
    }
  },

  setCategory: (category: string) => {
    set({
      filters: { ...get().filters, category, brands: [] },
      page: 1,
      allProducts: [],
      products: [],
      filteredTotal: 0,
      loading: true,
      error: null,
    });
  },

  setMinPrice: (minPrice: number | '') => {
    set({ filters: { ...get().filters, minPrice }, page: 1 });
    get().applyFiltersAndPagination();
  },

  setMaxPrice: (maxPrice: number | '') => {
    set({ filters: { ...get().filters, maxPrice }, page: 1 });
    get().applyFiltersAndPagination();
  },

  toggleBrand: (brand: string) => {
    const current = get().filters.brands;
    const brands = current.includes(brand)
      ? current.filter((b) => b !== brand)
      : [...current, brand];
    set({ filters: { ...get().filters, brands }, page: 1 });
    get().applyFiltersAndPagination();
  },

  clearFilters: () => {
    const hadCategory = get().filters.category !== '';
    if (hadCategory) {
      set({
        filters: { ...initialFilters },
        page: 1,
        allProducts: [],
        products: [],
        filteredTotal: 0,
        loading: true,
        error: null,
      });
    } else {
      set({ filters: { ...initialFilters }, page: 1 });
      get().applyFiltersAndPagination();
    }
  },

  setPage: (page: number) => {
    set({ page });
    get().applyFiltersAndPagination();
  },

  initializeFiltersFromQuery: ({ filters, page }) => {
    set({ filters, page });
  },
}));
