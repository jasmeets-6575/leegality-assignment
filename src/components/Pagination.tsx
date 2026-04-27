import { useProductsStore } from '../store/productsStore';

// Returns up to 5 page numbers centered around the current page
function getPageRange(page: number, totalPages: number): number[] {
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
}

const btnBase =
  'inline-flex items-center justify-center min-w-[36px] h-9 px-2 text-sm ' +
  'rounded-lg font-medium transition-colors focus:outline-none ' +
  'focus:ring-2 focus:ring-blue-500 focus:ring-offset-1';
const btnDefault = `${btnBase} border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed`;
const btnActive = `${btnBase} bg-blue-600 text-white border border-blue-600 shadow-sm`;

const Pagination = () => {
  const page = useProductsStore((s) => s.page);
  const limit = useProductsStore((s) => s.limit);
  const filteredTotal = useProductsStore((s) => s.filteredTotal);
  const setPage = useProductsStore((s) => s.setPage);

  const totalPages = Math.ceil(filteredTotal / limit) || 1;

  if (totalPages <= 1) return null;

  const pageNumbers = getPageRange(page, totalPages);
  const firstPageVisible = pageNumbers[0] === 1;
  const lastPageVisible = pageNumbers[pageNumbers.length - 1] === totalPages;

  const goTo = (p: number) => {
    if (p < 1 || p > totalPages || p === page) return;
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav role="navigation" aria-label="Pagination" className="mt-10 flex flex-col items-center gap-3 select-none">
      <p className="text-xs text-gray-400">
        Page <span className="font-semibold text-gray-600">{page}</span> of{' '}
        <span className="font-semibold text-gray-600">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1 flex-wrap justify-center">
        {/* Jump to first page */}
        {!firstPageVisible && (
          <>
            <button className={btnDefault} onClick={() => goTo(1)} aria-label="First page">«</button>
            {pageNumbers[0] > 2 && <span className="px-1 text-gray-400 text-sm">…</span>}
          </>
        )}

        <button className={btnDefault} onClick={() => goTo(page - 1)} disabled={page === 1} aria-label="Previous page">
          ‹ Prev
        </button>

        {pageNumbers.map((p) => (
          <button
            key={p}
            onClick={() => goTo(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={p === page ? btnActive : btnDefault}
          >
            {p}
          </button>
        ))}

        <button className={btnDefault} onClick={() => goTo(page + 1)} disabled={page === totalPages} aria-label="Next page">
          Next ›
        </button>

        {/* Jump to last page */}
        {!lastPageVisible && (
          <>
            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && <span className="px-1 text-gray-400 text-sm">…</span>}
            <button className={btnDefault} onClick={() => goTo(totalPages)} aria-label="Last page">»</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Pagination;
