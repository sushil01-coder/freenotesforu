import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleData } from '../../data/sample/index.js'
import { createSampleProvider } from './sampleProvider.js'

const catalog = createSampleProvider({ latencyMs: 0 })
const published = sampleData.resources.filter((resource) => resource.status === 'published')
const unpublished = sampleData.resources.filter((resource) => resource.status !== 'published')

// ---------------------------------------------------------------- data integrity

test('sample data: every reference points at a record that exists', () => {
  const ids = (list) => new Set(list.map((item) => item.id))
  const universities = ids(sampleData.universities)
  const faculties = new Map(sampleData.faculties.map((f) => [f.id, f]))
  const programs = new Map(sampleData.programs.map((p) => [p.id, p]))
  const periods = new Map(sampleData.periods.map((p) => [p.id, p]))
  const subjects = new Map(sampleData.subjects.map((s) => [s.id, s]))
  const chapters = new Map(sampleData.chapters.map((c) => [c.id, c]))
  const categories = ids(sampleData.categories)
  const examTypes = ids(sampleData.examTypes)

  for (const f of sampleData.faculties) assert.ok(universities.has(f.universityId), `faculty ${f.id}`)
  for (const p of sampleData.programs) {
    assert.ok(universities.has(p.universityId), `program ${p.id} university`)
    if (p.facultyId) {
      assert.equal(faculties.get(p.facultyId)?.universityId, p.universityId, `program ${p.id} faculty is in another university`)
    }
  }
  for (const period of sampleData.periods) assert.ok(programs.has(period.programId), `period ${period.id}`)
  for (const s of sampleData.subjects) {
    assert.ok(programs.has(s.programId), `subject ${s.id} program`)
    assert.equal(periods.get(s.periodId)?.programId, s.programId, `subject ${s.id} period is in another program`)
  }
  for (const c of sampleData.chapters) assert.ok(subjects.has(c.subjectId), `chapter ${c.id}`)
  for (const r of sampleData.resources) {
    assert.ok(subjects.has(r.subjectId), `resource ${r.id} subject`)
    assert.ok(categories.has(r.categoryId), `resource ${r.id} category`)
    if (r.chapterId) assert.equal(chapters.get(r.chapterId)?.subjectId, r.subjectId, `resource ${r.id} chapter`)
    if (r.examTypeId) assert.ok(examTypes.has(r.examTypeId), `resource ${r.id} exam type`)
  }
})

test('sample data: every record is flagged as sample and every name says so', () => {
  for (const [kind, list] of Object.entries(sampleData)) {
    for (const item of list) assert.equal(item.isSample, true, `${kind} ${item.id} is not flagged`)
  }
  for (const item of [...sampleData.universities, ...sampleData.faculties, ...sampleData.programs, ...sampleData.subjects]) {
    assert.match(item.name, /^Sample /, `${item.id} name does not start with "Sample"`)
  }
})

test('sample data: includes unpublished resources, so the visibility rule is really being tested', () => {
  assert.ok(unpublished.length > 10)
  assert.ok(new Set(unpublished.map((r) => r.status)).size === 3, 'pending, draft and archived should all be present')
  for (const r of unpublished) assert.equal(r.publishedAt, null)
})

// ---------------------------------------------------------------- the visibility rule

test('PUBLIC RULE: search returns published resources only', async () => {
  const all = await catalog.searchResources({ pageSize: 50 })
  assert.equal(all.total, published.length)
  const hidden = new Set(unpublished.map((r) => r.id))
  for (const item of all.items) assert.ok(!hidden.has(item.id), `${item.id} (${item.status}) leaked into search`)
})

test('PUBLIC RULE: unpublished resources cannot be opened', async () => {
  for (const r of unpublished) assert.equal(await catalog.getResource(r.id), null, `${r.id} (${r.status}) was reachable`)
})

test('PUBLIC RULE: related, latest and counts ignore unpublished resources', async () => {
  const hidden = new Set(unpublished.map((r) => r.id))
  const latest = await catalog.listLatestResources(100)
  assert.equal(latest.length, published.length)
  assert.ok(latest.every((r) => !hidden.has(r.id)))

  const some = await catalog.getResource(published[0].id)
  assert.ok(some.related.every((r) => !hidden.has(r.id)))

  const categories = await catalog.listCategories()
  assert.equal(categories.reduce((sum, c) => sum + c.resourceCount, 0), published.length)
})

// ---------------------------------------------------------------- pagination

test('pagination: default page size, totals and last page', async () => {
  const first = await catalog.searchResources()
  assert.equal(first.pageSize, 12)
  assert.equal(first.items.length, 12)
  assert.equal(first.totalPages, Math.ceil(published.length / 12))

  const last = await catalog.searchResources({ page: first.totalPages })
  assert.equal(last.items.length, published.length - 12 * (first.totalPages - 1))
})

test('pagination: pages never overlap', async () => {
  const one = await catalog.searchResources({ page: 1 })
  const two = await catalog.searchResources({ page: 2 })
  const overlap = one.items.filter((a) => two.items.some((b) => b.id === a.id))
  assert.equal(overlap.length, 0)
})

test('pagination: out-of-range and invalid pages are clamped, page size is capped', async () => {
  const past = await catalog.searchResources({ page: 999 })
  assert.equal(past.page, past.totalPages)
  assert.equal((await catalog.searchResources({ page: 'abc' })).page, 1)
  assert.equal((await catalog.searchResources({ pageSize: 100000 })).pageSize, 50)
  assert.equal((await catalog.searchResources({ pageSize: -3 })).pageSize, 12)
})

// ---------------------------------------------------------------- filters

test('filter: library by category slug', async () => {
  const result = await catalog.searchResources({ categorySlug: 'previous-year-questions', pageSize: 50 })
  assert.ok(result.total > 0)
  assert.ok(result.items.every((r) => r.category.slug === 'previous-year-questions'))
})

test('filter: an unknown library slug is empty, not everything', async () => {
  const result = await catalog.searchResources({ categorySlug: 'does-not-exist' })
  assert.equal(result.total, 0)
  assert.equal(result.totalPages, 0)
})

test('filter: academic hierarchy (university, faculty, program, period, subject, chapter)', async () => {
  const byUniversity = await catalog.searchResources({ universityId: 'sample-university-b', pageSize: 50 })
  assert.ok(byUniversity.total > 0 && byUniversity.items.every((r) => r.university.id === 'sample-university-b'))

  const byFaculty = await catalog.searchResources({ facultyId: 'sample-faculty-a-science', pageSize: 50 })
  assert.ok(byFaculty.total > 0 && byFaculty.items.every((r) => r.faculty.id === 'sample-faculty-a-science'))

  const byProgram = await catalog.searchResources({ programId: 'sample-program-a-bca', pageSize: 50 })
  assert.ok(byProgram.items.every((r) => r.program.id === 'sample-program-a-bca'))

  const byPeriod = await catalog.searchResources({ periodId: 'sample-program-a-bca-s2', pageSize: 50 })
  assert.ok(byPeriod.total > 0 && byPeriod.items.every((r) => r.period.id === 'sample-program-a-bca-s2'))

  const bySubject = await catalog.searchResources({ subjectId: 'sample-subject-programming-basics', pageSize: 50 })
  assert.ok(bySubject.total > 0 && bySubject.items.every((r) => r.subjectId === 'sample-subject-programming-basics'))

  // Pick a chapter that really has a published resource (some chapters only have pending ones).
  const chapterId = published.find((r) => r.chapterId).chapterId
  const byChapter = await catalog.searchResources({ chapterId, pageSize: 50 })
  assert.ok(byChapter.total > 0 && byChapter.items.every((r) => r.chapterId === chapterId))

  // A chapter whose only resource is pending must show nothing publicly.
  const pendingOnly = unpublished.find((r) => r.chapterId && !published.some((p) => p.chapterId === r.chapterId))
  if (pendingOnly) assert.equal((await catalog.searchResources({ chapterId: pendingOnly.chapterId })).total, 0)
})

test('filter: exam year, exam type and category combine (AND)', async () => {
  const result = await catalog.searchResources({
    categoryId: 'sample-category-previous-year-questions',
    examYear: '2024',
    examTypeId: 'sample-exam-regular',
    pageSize: 50,
  })
  assert.ok(result.total > 0)
  for (const r of result.items) {
    assert.equal(r.examYear, 2024)
    assert.equal(r.examTypeId, 'sample-exam-regular')
    assert.equal(r.category.slug, 'previous-year-questions')
  }
})

test('filter: conflicting filters give an empty result, not an error', async () => {
  const result = await catalog.searchResources({ universityId: 'sample-university-b', programId: 'sample-program-a-bca' })
  assert.equal(result.total, 0)
})

// ---------------------------------------------------------------- text search

test('search: all typed words must match, in any order, ignoring case', async () => {
  const result = await catalog.searchResources({ q: '2025 DATA structures', pageSize: 50 })
  assert.ok(result.total >= 2)
  for (const r of result.items) {
    assert.match(`${r.title} ${r.examYear}`.toLowerCase(), /data structures/)
    assert.equal(r.examYear, 2025)
  }
})

test('search: also matches academic names and codes, not just titles', async () => {
  assert.ok((await catalog.searchResources({ q: 'SCA201' })).total > 0)
  assert.ok((await catalog.searchResources({ q: 'sample university b' })).total > 0)
})

test('search: nothing matches -> empty result', async () => {
  const result = await catalog.searchResources({ q: 'zzzz-no-such-thing' })
  assert.equal(result.total, 0)
  assert.deepEqual(result.items, [])
})

// ---------------------------------------------------------------- sorting

test('sort: newest, oldest, title and exam year', async () => {
  const dates = (result) => result.items.map((r) => r.publishedAt)
  const newest = await catalog.searchResources({ sort: 'newest', pageSize: 50 })
  assert.deepEqual(dates(newest), [...dates(newest)].sort().reverse())

  const oldest = await catalog.searchResources({ sort: 'oldest', pageSize: 50 })
  assert.deepEqual(dates(oldest), [...dates(oldest)].sort())

  const title = await catalog.searchResources({ sort: 'title', pageSize: 50 })
  const titles = title.items.map((r) => r.title)
  assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b)))

  const year = await catalog.searchResources({ sort: 'exam-year', pageSize: 50 })
  const years = year.items.map((r) => r.examYear ?? -1)
  assert.deepEqual(years, [...years].sort((a, b) => b - a))
})

test('sort: an unknown value falls back to newest', async () => {
  const unknown = await catalog.searchResources({ sort: 'banana', pageSize: 5 })
  const newest = await catalog.searchResources({ sort: 'newest', pageSize: 5 })
  assert.deepEqual(unknown.items.map((r) => r.id), newest.items.map((r) => r.id))
})

// ---------------------------------------------------------------- filter options (cascade)

test('options: periods and chapters stay empty until a program / subject is chosen', async () => {
  const options = await catalog.getFilterOptions({})
  assert.deepEqual(options.periods, [])
  assert.deepEqual(options.chapters, [])
  assert.equal(options.universities.length, sampleData.universities.length)
})

test('options: choosing a university narrows faculties and programs', async () => {
  const options = await catalog.getFilterOptions({ universityId: 'sample-university-b' })
  assert.equal(options.faculties.length, 2)
  assert.equal(options.programs.length, 2)
  assert.ok(options.programs.every((o) => !o.label.includes('(')), 'no university suffix once one is chosen')
})

test('options: without a university, labels say which university they belong to', async () => {
  const options = await catalog.getFilterOptions({})
  assert.ok(options.programs.every((o) => /\(SU[A-D]\)$/.test(o.label)))
})

test('options: a program gives its periods in order; a subject gives its chapters', async () => {
  const withProgram = await catalog.getFilterOptions({ programId: 'sample-program-a-bca' })
  assert.equal(withProgram.periods.length, 8)
  assert.equal(withProgram.periods[0].label, 'Semester 1')

  const withSubject = await catalog.getFilterOptions({ subjectId: 'sample-subject-programming-basics' })
  assert.equal(withSubject.chapters.length, 5)
})

test('options: exam years are distinct and newest first', async () => {
  const { examYears } = await catalog.getFilterOptions({})
  const values = examYears.map((o) => Number(o.value))
  assert.deepEqual(values, [...new Set(values)].sort((a, b) => b - a))
  assert.ok(values.length >= 3)
})

// ---------------------------------------------------------------- directories and detail pages

test('universities: list, search and the empty university', async () => {
  assert.equal((await catalog.listUniversities()).length, 4)
  const found = await catalog.listUniversities({ q: 'university b' })
  assert.deepEqual(found.map((u) => u.id), ['sample-university-b'])

  const empty = await catalog.getUniversity('sample-university-d')
  assert.deepEqual(empty.faculties, [])
  assert.deepEqual(empty.programs, [])
})

test('detail lookups return null for unknown ids', async () => {
  assert.equal(await catalog.getUniversity('nope'), null)
  assert.equal(await catalog.getFaculty('nope'), null)
  assert.equal(await catalog.getProgram('nope'), null)
  assert.equal(await catalog.getSubject('nope'), null)
  assert.equal(await catalog.getResource('nope'), null)
})

test('faculty is optional for a program', async () => {
  const detail = await catalog.getProgram('sample-program-c-dit')
  assert.equal(detail.program.faculty, null)
  assert.equal(detail.program.university.id, 'sample-university-c')
})

test('program: periods match its structure (semesters or years)', async () => {
  const semesters = await catalog.getProgram('sample-program-a-bca')
  assert.equal(semesters.periods.length, 8)
  assert.ok(semesters.periods.every((p) => p.name.startsWith('Semester')))

  const years = await catalog.getProgram('sample-program-b-ba')
  assert.equal(years.periods.length, 3)
  assert.ok(years.periods.every((p) => p.name.startsWith('Year')))
})

test('period: a period only opens under its own program', async () => {
  assert.ok(await catalog.getPeriod('sample-program-a-bca', 'sample-program-a-bca-s1'))
  assert.equal(await catalog.getPeriod('sample-program-a-bbs', 'sample-program-a-bca-s1'), null)
  const withSubjects = await catalog.getPeriod('sample-program-a-bca', 'sample-program-a-bca-s1')
  assert.equal(withSubjects.subjects.length, 4)
  const noSubjects = await catalog.getPeriod('sample-program-a-bca', 'sample-program-a-bca-s5')
  assert.deepEqual(noSubjects.subjects, [])
})

test('subject: chapters are ordered and counts come from published resources', async () => {
  const detail = await catalog.getSubject('sample-subject-programming-basics')
  assert.deepEqual(detail.chapters.map((c) => c.number), [1, 2, 3, 4, 5])
  const direct = await catalog.searchResources({ subjectId: 'sample-subject-programming-basics', pageSize: 50 })
  assert.equal(detail.subject.resourceCount, direct.total)
})

test('resource detail: related items exclude itself, are capped and favour the same subject', async () => {
  const target = published.find((r) => r.subjectId === 'sample-subject-programming-basics')
  const detail = await catalog.getResource(target.id)
  assert.equal(detail.resource.id, target.id)
  assert.ok(detail.related.length > 0 && detail.related.length <= 4)
  assert.ok(detail.related.every((r) => r.id !== target.id))
  assert.equal(detail.related[0].subjectId, target.subjectId)
})

test('resource detail joins the full academic chain', async () => {
  const detail = await catalog.getResource(published.find((r) => r.chapterId).id)
  const { resource } = detail
  assert.ok(resource.university && resource.program && resource.period && resource.subject && resource.chapter && resource.category)
})
