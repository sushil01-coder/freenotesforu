import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyChange,
  clearFilters,
  hasActiveFilters,
  parseFilters,
  setPage,
  toCatalogQuery,
  toOptionsQuery,
  toSearchParams,
} from './filterState.js'

const parse = (query) => parseFilters(new URLSearchParams(query))

test('parse: empty URL gives all defaults', () => {
  const state = parse('')
  assert.equal(state.q, '')
  assert.equal(state.sort, 'newest')
  assert.equal(state.page, 1)
  assert.equal(state.university, '')
  assert.equal(hasActiveFilters(state), false)
})

test('parse: reads filters, search, sort and page', () => {
  const state = parse('q=%20data%20&university=u1&program=p1&year=2024&sort=title&page=3')
  assert.equal(state.q, 'data')
  assert.equal(state.university, 'u1')
  assert.equal(state.program, 'p1')
  assert.equal(state.year, '2024')
  assert.equal(state.sort, 'title')
  assert.equal(state.page, 3)
})

test('parse: invalid sort and page values fall back safely', () => {
  assert.equal(parse('sort=banana').sort, 'newest')
  assert.equal(parse('page=abc').page, 1)
  assert.equal(parse('page=-4').page, 1)
  assert.equal(parse('page=0').page, 1)
  assert.equal(parse('page=2.9').page, 2)
})

test('toSearchParams: leaves out empty values and defaults, and round-trips', () => {
  assert.equal(toSearchParams(parse('')).toString(), '')
  assert.equal(toSearchParams(parse('sort=newest&page=1')).toString(), '')
  const query = 'q=data&university=u1&subject=s1&year=2025&sort=oldest&page=2'
  assert.deepEqual(parse(toSearchParams(parse(query)).toString()), parse(query))
})

test('applyChange: any change returns to page 1', () => {
  const state = { ...parse('page=4&year=2024') }
  assert.equal(applyChange(state, 'year', '2023').page, 1)
  assert.equal(applyChange(state, 'q', 'x').page, 1)
})

test('applyChange: choosing a university clears everything below it, but not unrelated filters', () => {
  const state = parse('university=u1&faculty=f1&program=p1&period=pe1&subject=s1&chapter=c1&category=k1&year=2024')
  const next = applyChange(state, 'university', 'u2')
  assert.equal(next.university, 'u2')
  for (const key of ['faculty', 'program', 'period', 'subject', 'chapter']) assert.equal(next[key], '', key)
  assert.equal(next.category, 'k1')
  assert.equal(next.year, '2024')
})

test('applyChange: choosing a middle filter clears only the later ones', () => {
  const state = parse('university=u1&faculty=f1&program=p1&period=pe1&subject=s1&chapter=c1')
  const next = applyChange(state, 'program', 'p2')
  assert.equal(next.university, 'u1')
  assert.equal(next.faculty, 'f1')
  assert.equal(next.program, 'p2')
  assert.equal(next.period, '')
  assert.equal(next.subject, '')
  assert.equal(next.chapter, '')
})

test('applyChange: removing a filter (empty value) also clears the later ones', () => {
  const state = parse('university=u1&program=p1&subject=s1')
  const next = applyChange(state, 'university', '')
  assert.equal(next.university, '')
  assert.equal(next.program, '')
  assert.equal(next.subject, '')
})

test('applyChange does not change the original state', () => {
  const state = parse('university=u1&program=p1')
  applyChange(state, 'university', 'u2')
  assert.equal(state.program, 'p1')
})

test('setPage: never goes below 1 and ignores junk', () => {
  const state = parse('')
  assert.equal(setPage(state, 3).page, 3)
  assert.equal(setPage(state, 0).page, 1)
  assert.equal(setPage(state, -2).page, 1)
  assert.equal(setPage(state, 'x').page, 1)
})

test('clearFilters: removes search and filters, keeps the sort order', () => {
  const cleared = clearFilters(parse('q=a&university=u1&year=2024&sort=title&page=3'))
  assert.equal(hasActiveFilters(cleared), false)
  assert.equal(cleared.sort, 'title')
  assert.equal(cleared.page, 1)
})

test('hasActiveFilters: can ignore filters the page fixes itself', () => {
  const state = parse('category=k1')
  assert.equal(hasActiveFilters(state), true)
  assert.equal(hasActiveFilters(state, ['category']), false)
  assert.equal(hasActiveFilters(parse('q=a'), ['category']), true)
})

test('toCatalogQuery: maps URL names to catalog names', () => {
  const query = toCatalogQuery(parse('q=a&university=u1&faculty=f1&program=p1&period=pe1&subject=s1&chapter=c1&category=k1&examType=e1&year=2024&sort=title&page=2'))
  assert.deepEqual(query, {
    q: 'a',
    universityId: 'u1',
    facultyId: 'f1',
    programId: 'p1',
    periodId: 'pe1',
    subjectId: 's1',
    chapterId: 'c1',
    categoryId: 'k1',
    categorySlug: undefined,
    examTypeId: 'e1',
    examYear: '2024',
    sort: 'title',
    page: 2,
    pageSize: undefined,
  })
})

test('toCatalogQuery: a library fixes its category, so a stray ?category= in the URL cannot override it', () => {
  const query = toCatalogQuery(parse('category=other'), { categorySlug: 'study-notes', pageSize: 12 })
  assert.equal(query.categorySlug, 'study-notes')
  assert.equal(query.categoryId, '')
  assert.equal(query.pageSize, 12)
})

test('toOptionsQuery: only the hierarchy', () => {
  assert.deepEqual(toOptionsQuery(parse('university=u1&program=p1&year=2024&category=k')), {
    universityId: 'u1',
    facultyId: '',
    programId: 'p1',
    periodId: '',
    subjectId: '',
  })
})
