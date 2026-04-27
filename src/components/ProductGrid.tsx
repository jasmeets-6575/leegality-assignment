import type { Product } from '../types/productsTypes';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
}

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-24 gap-4 col-span-full">
    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
      <svg
        className="w-8 h-8 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0H4"
        />
      </svg>
    </div>
    <div className="text-center">
      <p className="text-gray-700 font-semibold text-sm">No products found</p>
      <p className="text-gray-400 text-xs mt-1">
        Try adjusting your filters or browse another category.
      </p>
    </div>
  </div>
);

const ProductGrid = ({ products }: ProductGridProps) => {
  if (products.length === 0) {
    return (
      <div className="grid grid-cols-1">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
