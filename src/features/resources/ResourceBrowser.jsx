import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { SearchX } from 'lucide-react'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Button from '../../components/common/Button'
import Pagination from '../../components/common/Pagination'
import { SkeletonCard } from '../../components/common/Skeleton'
import FilterBar from '../../components/forms/FilterBar'
import SearchBar from '../../components/forms/SearchBar'
import SelectInput from '../../components/forms/SelectInput'
import { useAsync } from '../../hooks/useAsync'
import { getFilterOptions, searchResources } from '../../services/catalog'
import { pluralize } from '../../utils/format'
import {
  SORT_OPTIONS,
  applyChange,
  clearFilters,
  hasActiveFilters,
  parseFilters,
  setPage,
  toCatalogQuery,
  toOptionsQuery,
  toSearchParams,
} from './filterState'
import ResourceGrid from './ResourceGrid'

const PAGE_SIZE = 12

// Pick a column count that leaves no lonely dropdown on the last row.
function filterColumns(count) {
  if (count === 5) return 5
  if (count === 6) return 3
  if (count >= 7) return 4
  return Math.max(2, count)
}

// How each filter is labelled and where its options come from in getFilterOptions().
const FILTER_DEFINITIONS = {
  university: { label: 'University', placeholder: 'All universities', optionsKey: 'universities' },
  faculty: { label: 'Faculty', placeholder: 'All faculties', optionsKey: 'faculties' },
  program: { label: 'Program', placeholder: 'All programs', optionsKey: 'programs' },
  period: { label: 'Semester / Year', placeholder: 'All semesters / years', optionsKey: 'periods', needs: 'program' },
  subject: { label: 'Subject', placeholder: 'All subjects', optionsKey: 'subjects' },
  chapter: { label: 'Chapter', placeholder: 'All chapters', optionsKey: 'chapters', needs: 'subject' },
  category: { label: 'Category', placeholder: 'All categories', optionsKey: 'categories' },
  examType: { label: 'Exam type', placeholder: 'All exam types', optionsKey: 'examTypes' },
  year: { label: 'Exam year', placeholder: 'All years', optionsKey: 'examYears' },
}

/**
 * Search + filters + sorting + paging for resources. Everything the visitor chooses lives in the URL.
 *
 *   <ResourceBrowser categorySlug="study-notes" filterKeys={['university', 'program', …]} emptyHint="…" />
 *
 * With `categorySlug` the browser is a "library": that category is fixed and not shown as a filter.
 * Without it, it is the general search page.
 */
export default function ResourceBrowser({ categorySlug, filterKeys, emptyHint, searchLabel = 'Search resources' }) {
  const [params, setParams] = useSearchParams()
  const state = useMemo(() => parseFilters(params), [params])

  const update = (next) => setParams(toSearchParams(next))

  const optionsRequest = useAsync(() => getFilterOptions(toOptionsQuery(state)), [
    state.university,
    state.faculty,
    state.program,
    state.period,
    state.subject,
  ])

  const query = toCatalogQuery(state, { categorySlug, pageSize: PAGE_SIZE })
  const results = useAsync(() => searchResources(query), [JSON.stringify(query)])

  const filters = filterKeys.map((key) => {
    const definition = FILTER_DEFINITIONS[key]
    return {
      id: key,
      label: definition.label,
      placeholder: definition.placeholder,
      value: state[key],
      options: optionsRequest.data?.[definition.optionsKey] ?? [],
      disabled: Boolean(definition.needs) && !state[definition.needs],
    }
  })

  function changePage(page) {
    update(setPage(state, page))
    document.getElementById('results-top')?.scrollIntoView({ block: 'start' })
  }

  const { data, error, loading } = results
  const filtered = hasActiveFilters(state, categorySlug ? ['category'] : [])

  return (
    <div>
      <SearchBar
        label={searchLabel}
        searchOnClear
        key={state.q} // re-created when the URL's search text changes (for example "Clear all"), so the box follows it
        defaultValue={state.q}
        onSearch={(q) => update(applyChange(state, 'q', q))}
        className="mb-5"
      />

      {optionsRequest.error ? (
        <ErrorState
          title="Filters did not load"
          description="We could not load the filter options. Please try again."
          onRetry={optionsRequest.reload}
          className="py-8"
        />
      ) : optionsRequest.data ? (
        <FilterBar
          filters={filters}
          columns={filterColumns(filters.length)}
          onChange={(key, value) => update(applyChange(state, key, value))}
          onClear={() => update(clearFilters(state))}
        />
      ) : (
        <div aria-hidden className="skeleton h-28 rounded-2xl" />
      )}

      <div id="results-top" className="mt-8 flex scroll-mt-24 flex-wrap items-end justify-between gap-4">
        <p role="status" aria-live="polite" className="text-sm font-semibold text-navy">
          {data ? pluralize(data.total, 'resource') : 'Loading resources…'}
          {data && state.q && <span className="font-normal text-body"> for “{state.q}”</span>}
        </p>
        <div className="w-full sm:w-56">
          <SelectInput
            label="Sort by"
            options={SORT_OPTIONS}
            value={state.sort}
            onChange={(event) => update({ ...state, sort: event.target.value, page: 1 })}
          />
        </div>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState
            title="Resources did not load"
            description="We could not load the resources. Please check your connection and try again."
            onRetry={results.reload}
          />
        ) : !data ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading resources">
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <SkeletonCard />
              </li>
            ))}
          </ul>
        ) : data.total === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No resources found"
            description={
              filtered
                ? 'Nothing matches your search and filters. Try removing a filter or using fewer words.'
                : (emptyHint ?? 'There are no resources here yet.')
            }
            action={
              filtered ? (
                <Button variant="secondary" onClick={() => update(clearFilters(state))}>
                  Clear search and filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div aria-busy={loading || undefined} className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <ResourceGrid items={data.items} />
            <Pagination page={data.page} totalPages={data.totalPages} onPageChange={changePage} className="mt-10" />
          </div>
        )}
      </div>
    </div>
  )
}
