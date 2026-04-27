import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useProductsStore } from '../store/productsStore';
import { StarRating } from '../components/ProductCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

interface LocationState {
  listingUrl?: string;
}

const MetaChip = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center gap-1.5">
    <span className="text-xs text-gray-400 font-medium uppercase tracking-wider min-w-[60px]">
      {label}
    </span>
    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1
                     rounded-full capitalize border border-blue-100">
      {value}
    </span>
  </div>
);

const StockBadge = ({ status }: { status: string }) => {
  const isAvailable =
    status.toLowerCase().includes('in stock') ||
    status.toLowerCase().includes('available');

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1
                      rounded-full border ${
                        isAvailable
                          ? 'text-green-700 bg-green-50 border-green-200'
                          : 'text-orange-700 bg-orange-50 border-orange-200'
                      }`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0
                        ${isAvailable ? 'bg-green-500' : 'bg-orange-500'}`} />
      {status}
    </span>
  );
};

const InfoRow = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
    <span className="text-gray-400 mt-0.5 flex-shrink-0">{icon}</span>
    <span className="text-sm text-gray-600 leading-relaxed">{text}</span>
  </div>
);

interface PageHeaderProps {
  onBack: () => void;
  crumb: string;
}

const PageHeader = ({ onBack, crumb }: PageHeaderProps) => (
  <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
    <div className="max-w-screen-lg mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-medium text-gray-600
                   hover:text-gray-900 transition-colors flex-shrink-0
                   focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1 py-0.5"
        aria-label="Go back to product listing"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
          stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>
      <div className="w-px h-4 bg-gray-200 flex-shrink-0" />
      <p className="text-sm text-gray-400 truncate" title={crumb}>{crumb}</p>
    </div>
  </header>
);

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const product = useProductsStore((s) => s.selectedProduct);
  const detailLoading = useProductsStore((s) => s.detailLoading);
  const detailError = useProductsStore((s) => s.detailError);
  const fetchProductById = useProductsStore((s) => s.fetchProductById);

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const listingUrl = (location.state as LocationState | null)?.listingUrl ?? '/';
  const handleBack = () => navigate(listingUrl);

  useEffect(() => {
    if (id) {
      void fetchProductById(id);
      setActiveImageIdx(0);
    }
  }, [fetchProductById, id]);

  const imageList = useMemo<string[]>(() => {
    if (!product) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const src of [product.thumbnail, ...product.images]) {
      if (src && !seen.has(src)) {
        seen.add(src);
        list.push(src);
      }
    }
    return list;
  }, [product]);

  const mainImage = imageList[activeImageIdx] ?? product?.thumbnail ?? '';

  const discountedPrice =
    product && product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : null;
  const savedAmount = discountedPrice !== null && product
    ? product.price - discountedPrice
    : null;

  if (detailLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader onBack={handleBack} crumb="Loading product…" />
        <Loading message="Loading product…" />
      </div>
    );
  }

  if (detailError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader onBack={handleBack} crumb="Error" />
        <div className="max-w-screen-lg mx-auto px-4 py-10">
          <ErrorMessage
            message={detailError}
            onRetry={() => id && void fetchProductById(id)}
          />
          <div className="flex justify-center mt-6">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800
                         font-medium hover:underline transition-colors"
            >
              ← Back to Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader onBack={handleBack} crumb="Not found" />
        <div className="max-w-screen-lg mx-auto px-4 py-20 flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-700">Product not found</p>
            <p className="text-sm text-gray-400 mt-1">
              This product may have been removed or the link is invalid.
            </p>
          </div>
          <button
            onClick={handleBack}
            className="mt-2 flex items-center gap-2 text-sm text-blue-600
                       hover:text-blue-800 font-medium hover:underline transition-colors"
          >
            ← Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader onBack={handleBack} crumb={product.title} />

      <main className="max-w-screen-lg mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="flex flex-col md:flex-row">

            <div className="md:w-2/5 flex-shrink-0 p-6 bg-gray-50
                            border-b md:border-b-0 md:border-r border-gray-100">
              <div className="aspect-square rounded-xl overflow-hidden bg-white
                              flex items-center justify-center border border-gray-100">
                <img
                  src={mainImage}
                  alt={product.title}
                  className="w-full h-full object-contain p-6"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = product.thumbnail;
                  }}
                />
              </div>

              {/* Only rendered when there are 2+ unique images */}
              {imageList.length > 1 && (
                <div className="flex gap-2 mt-4 flex-wrap">
                  {imageList.map((src, idx) => (
                    <button
                      key={src}
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      aria-pressed={idx === activeImageIdx}
                      className={`w-14 h-14 rounded-lg overflow-hidden border-2 flex-shrink-0
                                  transition-all focus:outline-none focus:ring-2 focus:ring-blue-500
                                  ${idx === activeImageIdx
                                    ? 'border-blue-500 shadow-sm'
                                    : 'border-gray-200 hover:border-gray-400'
                                  }`}
                    >
                      <img
                        src={src}
                        alt={`${product.title} — image ${idx + 1}`}
                        className="w-full h-full object-contain p-1 bg-white"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = product.thumbnail;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 p-6 sm:p-8 flex flex-col gap-5 overflow-hidden">
              <div className="flex flex-wrap gap-2">
                <MetaChip label="Category" value={product.category} />
                {product.brand && <MetaChip label="Brand" value={product.brand} />}
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
                {product.title}
              </h1>

              <div className="flex items-center gap-2.5">
                <StarRating rating={product.rating} size="md" />
                <span className="text-sm text-gray-400">{product.rating.toFixed(1)} / 5</span>
              </div>

              <div className="flex items-baseline gap-3 flex-wrap">
                {discountedPrice !== null ? (
                  <>
                    <span className="text-3xl font-extrabold text-gray-900">
                      ${discountedPrice.toFixed(2)}
                    </span>
                    <span className="text-lg text-gray-400 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="text-sm font-semibold text-red-600 bg-red-50
                                     px-2.5 py-1 rounded-full border border-red-100">
                      -{Math.round(product.discountPercentage)}% OFF
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-extrabold text-gray-900">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>

              {savedAmount !== null && savedAmount > 0 && (
                <p className="text-sm text-green-600 font-semibold -mt-2">
                  You save ${savedAmount.toFixed(2)}
                </p>
              )}

              {product.availabilityStatus && (
                <StockBadge status={product.availabilityStatus} />
              )}

              <div className="border-t border-gray-100" />

              <div>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Description
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
              </div>

              {product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <span key={tag}
                      className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1
                                 rounded-full border border-gray-200">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-100" />

              <div>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  Policies
                </h2>
                {product.shippingInformation && (
                  <InfoRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round"
                          d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M10 12l2 2 4-4" />
                      </svg>
                    }
                    text={product.shippingInformation}
                  />
                )}
                {product.returnPolicy && (
                  <InfoRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round"
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    }
                    text={product.returnPolicy}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductDetailPage;
