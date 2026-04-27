import type {
  Product,
  ProductsApiResponse,
  Category,
} from '../types/productsTypes';

const BASE_URL = 'https://dummyjson.com';

const SELECT_FIELDS =
  'id,title,description,price,discountPercentage,rating,' +
  'brand,category,thumbnail,images,tags,availabilityStatus,returnPolicy,shippingInformation';

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);

  if (!res.ok) {
    let serverMessage = res.statusText;
    try {
      const body = await res.json() as { message?: string };
      if (body.message) serverMessage = body.message;
    } catch {}
    throw new Error(`API error ${res.status}: ${serverMessage} (${path})`);
  }

  return res.json() as Promise<T>;
}

export async function getProducts(limit: number, skip: number): Promise<ProductsApiResponse> {
  return apiFetch<ProductsApiResponse>(
    `/products?limit=${limit}&skip=${skip}&select=${SELECT_FIELDS}`,
  );
}

export async function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/products/categories');
}

export async function getProductsByCategory(
  category: string,
  limit: number,
  skip: number,
): Promise<ProductsApiResponse> {
  const encoded = encodeURIComponent(category);
  return apiFetch<ProductsApiResponse>(
    `/products/category/${encoded}?limit=${limit}&skip=${skip}&select=${SELECT_FIELDS}`,
  );
}

export async function getProductById(id: string | number): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`);
}
