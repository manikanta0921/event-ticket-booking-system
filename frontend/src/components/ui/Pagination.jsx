export default function Pagination({ page = 1, totalPages = 1, onPageChange, className = '' }) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav className={`flex items-center justify-center gap-1 ${className}`} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPageChange?.(page - 1)}
        disabled={page <= 1}
        className="rounded-md px-3 py-1.5 text-small text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
      >
        Previous
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange?.(p)}
          aria-current={p === page ? 'page' : undefined}
          className={[
            'rounded-md px-3 py-1.5 text-small',
            p === page ? 'bg-primary-600 text-white' : 'text-foreground hover:bg-background',
          ].join(' ')}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPageChange?.(page + 1)}
        disabled={page >= totalPages}
        className="rounded-md px-3 py-1.5 text-small text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>
    </nav>
  )
}
