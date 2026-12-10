import { Link } from 'react-router'
import { ChevronRight, House } from 'lucide-react'
import { cn } from '../../utils/cn'

/**
 * Shows where the visitor is in the University → Program → Subject hierarchy.
 * The last item is the current page, so it is not a link.
 *
 *   <Breadcrumbs items={[{ label: 'Universities', to: '/universities' }, { label: 'Current page' }]} />
 */
export default function Breadcrumbs({ items = [], showHome = true, className }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {showHome && (
          <li className="flex items-center gap-1.5">
            <Link
              to="/"
              aria-label="Home"
              className="grid size-7 place-items-center rounded-lg text-muted transition hover:bg-brand-100 hover:text-primary"
            >
              <House aria-hidden className="size-4" />
            </Link>
            {items.length > 0 && <ChevronRight aria-hidden className="size-4 text-brand-300" />}
          </li>
        )}
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {isLast || !item.to ? (
                <span aria-current={isLast ? 'page' : undefined} className={cn('font-semibold', isLast ? 'text-navy' : 'text-muted')}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="font-medium text-muted transition hover:text-primary">
                  {item.label}
                </Link>
              )}
              {!isLast && <ChevronRight aria-hidden className="size-4 text-brand-300" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
