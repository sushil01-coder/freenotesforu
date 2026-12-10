import { cn } from '../../utils/cn'

/** A shimmering placeholder block. Size it with className (h-4 w-32 …). */
export default function Skeleton({ className }) {
  return <div aria-hidden className={cn('skeleton rounded-lg', className)} />
}

/** Several lines of placeholder text; the last line is shorter. */
export function SkeletonText({ lines = 3, className }) {
  return (
    <div aria-hidden className={cn('space-y-2.5', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-3.5', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

/** Placeholder shaped like a resource card, shown while a list loads. */
export function SkeletonCard({ className }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn('rounded-2xl border border-line bg-white p-5 shadow-card', className)}
    >
      <div className="flex items-start gap-4">
        <Skeleton className="size-12 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      </div>
      <SkeletonText lines={2} className="mt-5" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </div>
  )
}
