import { PackageOpen } from 'lucide-react'
import { cn } from '../../utils/cn'

/** Shown when a list or search has nothing to display. Always explain why and what to do next. */
export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-3xl border-2 border-dashed border-line bg-white/60 px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-5 grid size-16 animate-float place-items-center rounded-2xl bg-brand-100 text-primary">
        <Icon aria-hidden className="size-8" />
      </div>
      <h3 className="font-display text-lg font-semibold text-navy">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-body">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
