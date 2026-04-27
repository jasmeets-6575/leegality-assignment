export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  /** Not all DummyJSON products include a brand. */
  brand?: string;
  category: string;
  thumbnail: string;
  images: string[];
  tags: string[];
  availabilityStatus: string;
  returnPolicy: string;
  shippingInformation: string;
}

export interface Category {
  slug: string;
  name: string;
  url: string;
}

export interface ProductsApiResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface ProductsFilters {
  category: string;
  minPrice: number | '';
  maxPrice: number | '';
  brands: string[];
}

export interface ProductsStoreState {
  allProducts: Product[];
  products: Product[];
  selectedProduct: Product | null;
  categories: Category[];
  filters: ProductsFilters;
  page: number;
  limit: number;
  total: number;
  filteredTotal: number;
  loading: boolean;
  detailLoading: boolean;
  categoriesLoading: boolean;
  error: string | null;
  detailError: string | null;
  fetchProducts: (category: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchProductById: (id: string | number) => Promise<void>;
  setCategory: (category: string) => void;
  setMinPrice: (minPrice: number | '') => void;
  setMaxPrice: (maxPrice: number | '') => void;
  toggleBrand: (brand: string) => void;
  clearFilters: () => void;
  setPage: (page: number) => void;
  initializeFiltersFromQuery: (params: { filters: ProductsFilters; page: number }) => void;
  applyFiltersAndPagination: () => void;
}
