// Pure logic for the resource filters. No React here, so it can be unit-tested.
//
// The filters live in the URL query string (?university=…&program=…&page=2), which makes every
// result page shareable, bookmarkable and friendly to the browser's Back button.

/** Hierarchy filters, in cascade order: choosing one clears everything after it. */
export const CASCADE = ['university', 'faculty', 'program', 'period', 'subject', 'chapter']

/** Filters that are independent of the hierarchy. */
export const OTHER_FILTERS = ['category', 'examType', 'year']

export const FILTER_KEYS = [...CASCADE, ...OTHER_FILTERS]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title (A to Z)' },
  { value: 'exam-year', label: 'Exam year (latest)' },
]
const SORT_VALUES = SORT_OPTIONS.map((option) => option.value)
export const DEFAULT_SORT = 'newest'

/** Reads a URLSearchParams into a clean state object. Unknown or invalid values are dropped. */
export function parseFilters(params) {
  const state = { q: (params.get('q') ?? '').trim(), sort: DEFAULT_SORT, page: 1 }
  for (const key of FILTER_KEYS) state[key] = params.get(key) ?? ''

  const sort = params.get('sort')
  if (SORT_VALUES.includes(sort)) state.sort = sort

  const page = Number.parseInt(params.get('page') ?? '', 10)
  if (Number.isInteger(page) && page > 1) state.page = page

  return state
}

/** Writes a state object back to a URLSearchParams, leaving out empty values and defaults. */
export function toSearchParams(state) {
  const params = new URLSearchParams()
  if (state.q) params.set('q', state.q)
  for (const key of FILTER_KEYS) if (state[key]) params.set(key, state[key])
  if (state.sort && state.sort !== DEFAULT_SORT) params.set('sort', state.sort)
  if (state.page > 1) params.set('page', String(state.page))
  return params
}

/**
 * Applies one change. Any filter or search change goes back to page 1, and changing a hierarchy filter
 * clears the ones below it (a program only makes sense inside its university).
 */
export function applyChange(state, key, value) {
  const next = { ...state, [key]: value, page: 1 }
  const position = CASCADE.indexOf(key)
  if (position !== -1) for (const later of CASCADE.slice(position + 1)) next[later] = ''
  return next
}

export function setPage(state, page) {
  return { ...state, page: Math.max(1, Number.parseInt(page, 10) || 1) }
}

/** Resets every filter and the search, but keeps the sort order. */
export function clearFilters(state) {
  return { ...parseFilters(new URLSearchParams()), sort: state.sort }
}

export function hasActiveFilters(state, ignore = []) {
  return Boolean(state.q) || FILTER_KEYS.some((key) => !ignore.includes(key) && state[key])
}

/** Translates the URL state into the argument object the catalog service understands. */
export function toCatalogQuery(state, { categorySlug, pageSize } = {}) {
  return {
    q: state.q,
    universityId: state.university,
    facultyId: state.faculty,
    programId: state.program,
    periodId: state.period,
    subjectId: state.subject,
    chapterId: state.chapter,
    categoryId: categorySlug ? '' : state.category,
    categorySlug,
    examTypeId: state.examType,
    examYear: state.year,
    sort: state.sort,
    page: state.page,
    pageSize,
  }
}

/** Only the hierarchy choices, used to ask the catalog which dropdown options are still valid. */
export function toOptionsQuery(state) {
  return {
    universityId: state.university,
    facultyId: state.faculty,
    programId: state.program,
    periodId: state.period,
    subjectId: state.subject,
  }
}
