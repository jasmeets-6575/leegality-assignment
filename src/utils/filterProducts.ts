import type { Product, ProductsFilters } from '../types/productsTypes';

export function filterProducts(
  products: readonly Product[],
  filters: ProductsFilters,
): Product[] {
  return products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.minPrice !== '' && product.price < filters.minPrice) return false;
    if (filters.maxPrice !== '' && product.price > filters.maxPrice) return false;
    if (filters.brands.length > 0) {
      if (!product.brand || !filters.brands.includes(product.brand)) return false;
    }
    return true;
  });
}

export function extractUniqueBrands(products: readonly Product[]): string[] {
  const seen = new Set<string>();
  for (const p of products) {
    if (p.brand?.trim()) seen.add(p.brand.trim());
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}
