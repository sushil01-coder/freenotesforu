import { Link } from 'react-router'
import { ArrowRight, FileX } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import { SkeletonCard } from '../../components/common/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { searchResources } from '../../services/catalog'
import ResourceGrid from '../resources/ResourceGrid'

/**
 * "Resources in this university / program / subject": the first few published resources, with a link to the
 * full filtered search. `filter` uses the catalog's names, `searchParams` the matching URL query for "view all".
 */
export default function ResourceSection({ title = 'Resources', filter, searchParams, limit = 6 }) {
  const request = useAsync(() => searchResources({ ...filter, pageSize: limit }), [JSON.stringify(filter), limit])
  const { data, error, reload } = request
  const viewAll = `/search?${new URLSearchParams(searchParams)}`

  return (
    <section aria-labelledby="resources-heading" className="mt-14">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 id="resources-heading" className="font-display text-2xl font-bold text-navy">
          {title}
        </h2>
        {data && data.total > data.items.length && (
          <Link to={viewAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            View all {data.total} <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>

      {error ? (
        <ErrorState title="Resources did not load" onRetry={reload} />
      ) : !data ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading resources">
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index}>
              <SkeletonCard />
            </li>
          ))}
        </ul>
      ) : data.total === 0 ? (
        <EmptyState
          icon={FileX}
          title="No resources yet"
          description="Nothing has been published here yet. Check back later, or browse the other libraries."
        />
      ) : (
        <ResourceGrid items={data.items} />
      )}
    </section>
  )
}
