import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { SearchX } from 'lucide-react'
import Container from '../../components/common/Container'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import PageHeader from '../../components/common/PageHeader'
import { SkeletonCard } from '../../components/common/Skeleton'
import Button from '../../components/common/Button'
import SearchBar from '../../components/forms/SearchBar'
import SelectInput from '../../components/forms/SelectInput'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getFilterOptions } from '../../services/catalog'
import { pluralize } from '../../utils/format'

/**
 * A searchable directory (universities, faculties, programs, subjects). The search text and the optional
 * university filter live in the URL, so a filtered directory can be shared.
 *
 *   <DirectoryPage title="Programs" noun="program" fetchItems={({ q, universityId }) => listPrograms({ q, universityId })}
 *     renderItem={(program) => <ProgramCard … />} withUniversityFilter />
 */
export default function DirectoryPage({
  title,
  eyebrow = 'Browse',
  description,
  noun,
  nounPlural = `${noun}s`,
  fetchItems,
  renderItem,
  withUniversityFilter = false,
  emptyDescription,
}) {
  usePageTitle(title)
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const universityId = params.get('university') ?? ''

  const update = (next) => {
    const merged = { q, universityId, ...next }
    const search = new URLSearchParams()
    if (merged.q) search.set('q', merged.q)
    if (merged.universityId) search.set('university', merged.universityId)
    setParams(search)
  }

  const items = useAsync(() => fetchItems({ q, universityId }), [q, universityId])
  const options = useAsync(() => (withUniversityFilter ? getFilterOptions({}) : Promise.resolve(null)), [withUniversityFilter])
  const universities = useMemo(() => options.data?.universities ?? [], [options.data])

  const { data, error, loading } = items
  const filtered = Boolean(q || universityId)

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader eyebrow={eyebrow} title={title} description={description} breadcrumbs={[{ label: title }]} />

      <div className="mb-8 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
        <SearchBar
          key={q}
          searchOnClear
          defaultValue={q}
          label={`Search ${title.toLowerCase()}`}
          placeholder={`Search ${title.toLowerCase()}…`}
          onSearch={(value) => update({ q: value })}
        />
        {withUniversityFilter && (
          <SelectInput
            label="University"
            placeholder="All universities"
            options={universities}
            value={universityId}
            onChange={(event) => update({ universityId: event.target.value })}
          />
        )}
      </div>

      {data && (
        <p role="status" aria-live="polite" className="mb-5 text-sm font-semibold text-navy">
          {pluralize(data.length, noun, nounPlural)}
        </p>
      )}

      {error ? (
        <ErrorState onRetry={items.reload} />
      ) : !data ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <SkeletonCard />
            </li>
          ))}
        </ul>
      ) : data.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={`No ${nounPlural} found`}
          description={filtered ? 'Nothing matches your search. Try fewer words or clear the filter.' : emptyDescription}
          action={
            filtered ? (
              <Button variant="secondary" onClick={() => update({ q: '', universityId: '' })}>
                Show all {nounPlural}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul
          aria-busy={loading || undefined}
          className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}
        >
          {data.map((item) => (
            <li key={item.id} className="min-w-0">
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
    </Container>
  )
}
