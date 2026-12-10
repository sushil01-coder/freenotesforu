import Skeleton, { SkeletonCard } from './Skeleton'

/** Fallback shown for a moment while a page's code is being loaded. */
export default function PageLoader() {
  return (
    <div role="status" aria-label="Loading page" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-lg" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard className="hidden sm:block" />
        <SkeletonCard className="hidden lg:block" />
      </div>
    </div>
  )
}
