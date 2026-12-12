import { ChevronLeft, ChevronRight } from 'lucide-react'
import { buildPageList } from '../../utils/pagination'
import { cn } from '../../utils/cn'

const pageButton =
  'grid size-10 place-items-center rounded-xl text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-40'

/** Controlled pagination: you own `page`, it calls `onPageChange(newPage)`. */
export default function Pagination({ page, totalPages, onPageChange, siblings = 1, className }) {
  if (!totalPages || totalPages <= 1) return null
  const items = buildPageList(page, totalPages, siblings)

  return (
    <nav aria-label="Pagination" className={cn('flex flex-wrap items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(pageButton, 'border border-line bg-white text-navy hover:border-primary/40 hover:text-primary')}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </button>

      {items.map((item) =>
        typeof item === 'string' ? (
          <span key={item} aria-hidden className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              pageButton,
              item === page
                ? 'bg-brand-gradient text-white shadow-button'
                : 'text-body hover:bg-brand-100 hover:text-primary',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={cn(pageButton, 'border border-line bg-white text-navy hover:border-primary/40 hover:text-primary')}
      >
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </nav>
  )
}
