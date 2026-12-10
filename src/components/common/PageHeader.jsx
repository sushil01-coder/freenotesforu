import Breadcrumbs from './Breadcrumbs'
import { cn } from '../../utils/cn'

/** Standard page title block: optional breadcrumbs, eyebrow, title, description and action buttons. */
export default function PageHeader({ eyebrow, title, description, breadcrumbs, actions, className }) {
  return (
    <header className={cn('mb-8', className)}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-5" />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          {eyebrow && (
            <p className="mb-2 font-display text-xs font-semibold tracking-widest text-primary uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl font-bold text-navy sm:text-4xl">{title}</h1>
          {description && <p className="mt-3 text-base text-body sm:text-lg">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </header>
  )
}
