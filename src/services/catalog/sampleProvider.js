// The sample-data implementation of the catalog service.
//
// A Supabase version (added once real content can be entered, after the Phase 3 database exists) has THE SAME function names, inputs and outputs, and the pages will never notice.
// All the "database work" (joining, filtering, sorting, paginating) lives here, never in React pages.
//
// SECURITY RULE (mirrors the database rule in the Phase 3 migrations): the public site may only ever see resources whose
// status is "published". Every resource query below starts from `publicResources`.
import { sampleData } from '../../data/sample/index.js'
import { paginate } from '../../utils/pagination.js'
import { matchesQuery } from '../../utils/text.js'

const DEFAULT_PAGE_SIZE = 12
const MAX_PAGE_SIZE = 50
const RELATED_LIMIT = 4

const byName = (a, b) => a.name.localeCompare(b.name)
const newestFirst = (a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.id.localeCompare(b.id)

const SORTERS = {
  newest: newestFirst,
  oldest: (a, b) => (a.publishedAt ?? '').localeCompare(b.publishedAt ?? '') || a.id.localeCompare(b.id),
  title: (a, b) => a.title.localeCompare(b.title),
  // Newest exam year first; resources without an exam year go last.
  'exam-year': (a, b) => (b.examYear ?? -1) - (a.examYear ?? -1) || newestFirst(a, b),
}

function pageSizeFrom(value) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE
}

/**
 * @param {object}  [options]
 * @param {object}  [options.data]       the dataset (tests pass a smaller one)
 * @param {number}  [options.latencyMs]  pretend network delay, so loading states can be seen. 0 in tests.
 */
export function createSampleProvider({ data = sampleData, latencyMs = 0 } = {}) {
  const index = (list) => new Map(list.map((item) => [item.id, item]))
  const universityById = index(data.universities)
  const facultyById = index(data.faculties)
  const programById = index(data.programs)
  const periodById = index(data.periods)
  const subjectById = index(data.subjects)
  const chapterById = index(data.chapters)
  const categoryById = index(data.categories)
  const examTypeById = index(data.examTypes)

  const publicResources = data.resources.filter((resource) => resource.status === 'published')

  // ----- counts, worked out from the published resources only (never invented) -----
  const counts = {
    subject: new Map(),
    chapter: new Map(),
    period: new Map(),
    program: new Map(),
    faculty: new Map(),
    university: new Map(),
    category: new Map(),
  }
  const bump = (map, key) => key && map.set(key, (map.get(key) ?? 0) + 1)
  for (const resource of publicResources) {
    const subject = subjectById.get(resource.subjectId)
    const program = programById.get(subject.programId)
    bump(counts.subject, subject.id)
    bump(counts.chapter, resource.chapterId)
    bump(counts.period, subject.periodId)
    bump(counts.program, program.id)
    bump(counts.faculty, program.facultyId)
    bump(counts.university, program.universityId)
    bump(counts.category, resource.categoryId)
  }
  const countOf = (kind, id) => counts[kind].get(id) ?? 0

  const programsOfUniversity = (id) => data.programs.filter((program) => program.universityId === id)
  const programsOfFaculty = (id) => data.programs.filter((program) => program.facultyId === id)
  const subjectsOf = (field, id) => data.subjects.filter((subject) => subject[field] === id)

  // ----- views: a record joined with the records it belongs to -----
  const facultyOf = (program) => (program.facultyId ? facultyById.get(program.facultyId) : null)

  const programView = (program) => ({
    ...program,
    university: universityById.get(program.universityId),
    faculty: facultyOf(program),
    subjectCount: subjectsOf('programId', program.id).length,
    resourceCount: countOf('program', program.id),
  })

  const subjectView = (subject) => {
    const program = programById.get(subject.programId)
    return {
      ...subject,
      period: periodById.get(subject.periodId),
      program,
      faculty: facultyOf(program),
      university: universityById.get(program.universityId),
      resourceCount: countOf('subject', subject.id),
    }
  }

  const resourceView = (resource) => {
    const subject = subjectById.get(resource.subjectId)
    const program = programById.get(subject.programId)
    return {
      ...resource,
      category: categoryById.get(resource.categoryId),
      examType: resource.examTypeId ? examTypeById.get(resource.examTypeId) : null,
      chapter: resource.chapterId ? chapterById.get(resource.chapterId) : null,
      subject,
      period: periodById.get(subject.periodId),
      program,
      faculty: facultyOf(program),
      university: universityById.get(program.universityId),
    }
  }

  // ===== the public API =====

  function listUniversities({ q = '' } = {}) {
    return data.universities
      .filter((university) => matchesQuery([university.name, university.shortName, university.location], q))
      .map((university) => ({
        ...university,
        facultyCount: data.faculties.filter((faculty) => faculty.universityId === university.id).length,
        programCount: programsOfUniversity(university.id).length,
        resourceCount: countOf('university', university.id),
      }))
      .sort(byName)
  }

  function getUniversity(id) {
    const university = universityById.get(id)
    if (!university) return null
    return {
      university: { ...university, resourceCount: countOf('university', id) },
      faculties: data.faculties
        .filter((faculty) => faculty.universityId === id)
        .map((faculty) => ({
          ...faculty,
          programCount: programsOfFaculty(faculty.id).length,
          resourceCount: countOf('faculty', faculty.id),
        }))
        .sort(byName),
      programs: programsOfUniversity(id).map(programView).sort(byName),
    }
  }

  function listFaculties({ universityId, q = '' } = {}) {
    return data.faculties
      .filter((faculty) => !universityId || faculty.universityId === universityId)
      .filter((faculty) => matchesQuery([faculty.name, universityById.get(faculty.universityId).name], q))
      .map((faculty) => ({
        ...faculty,
        university: universityById.get(faculty.universityId),
        programCount: programsOfFaculty(faculty.id).length,
        resourceCount: countOf('faculty', faculty.id),
      }))
      .sort((a, b) => byName(a, b) || byName(a.university, b.university))
  }

  function getFaculty(id) {
    const faculty = facultyById.get(id)
    if (!faculty) return null
    return {
      faculty: { ...faculty, resourceCount: countOf('faculty', id) },
      university: universityById.get(faculty.universityId),
      programs: programsOfFaculty(id).map(programView).sort(byName),
    }
  }

  function listPrograms({ universityId, facultyId, q = '' } = {}) {
    return data.programs
      .filter((program) => !universityId || program.universityId === universityId)
      .filter((program) => !facultyId || program.facultyId === facultyId)
      .map(programView)
      .filter((program) =>
        matchesQuery(
          [program.name, program.shortName, program.university.name, program.university.shortName, program.faculty?.name],
          q,
        ),
      )
      .sort(byName)
  }

  function getProgram(id) {
    const program = programById.get(id)
    if (!program) return null
    return {
      program: programView(program),
      periods: data.periods
        .filter((period) => period.programId === id)
        .sort((a, b) => a.number - b.number)
        .map((period) => ({
          ...period,
          subjectCount: subjectsOf('periodId', period.id).length,
          resourceCount: countOf('period', period.id),
        })),
    }
  }

  function getPeriod(programId, periodId) {
    const period = periodById.get(periodId)
    // The period must really belong to that program; otherwise the URL is wrong and we say "not found".
    if (!period || period.programId !== programId) return null
    return {
      period: { ...period, resourceCount: countOf('period', periodId) },
      program: programView(programById.get(programId)),
      subjects: subjectsOf('periodId', periodId)
        .map(subjectView)
        .sort((a, b) => a.code.localeCompare(b.code)),
    }
  }

  function listSubjects({ universityId, programId, periodId, q = '' } = {}) {
    return data.subjects
      .map(subjectView)
      .filter((subject) => !universityId || subject.university.id === universityId)
      .filter((subject) => !programId || subject.programId === programId)
      .filter((subject) => !periodId || subject.periodId === periodId)
      .filter((subject) =>
        matchesQuery([subject.name, subject.code, subject.program.name, subject.program.shortName, subject.university.name], q),
      )
      .sort(
        (a, b) =>
          byName(a.university, b.university) ||
          byName(a.program, b.program) ||
          a.period.number - b.period.number ||
          a.code.localeCompare(b.code),
      )
  }

  function getSubject(id) {
    const subject = subjectById.get(id)
    if (!subject) return null
    return {
      subject: subjectView(subject),
      chapters: data.chapters
        .filter((chapter) => chapter.subjectId === id)
        .sort((a, b) => a.number - b.number)
        .map((chapter) => ({ ...chapter, resourceCount: countOf('chapter', chapter.id) })),
    }
  }

  function listCategories() {
    return data.categories.map((category) => ({ ...category, resourceCount: countOf('category', category.id) }))
  }

  function listExamTypes() {
    return data.examTypes.map((type) => ({ ...type }))
  }

  /**
   * Options for the filter dropdowns, narrowed by what is already chosen (University -> Faculty -> Program ->
   * Period -> Subject -> Chapter). Each list is [{ value, label }].
   */
  function getFilterOptions({ universityId, facultyId, programId, periodId, subjectId } = {}) {
    const option = (value, label) => ({ value, label })
    const withUniversity = (label, universityShortName) => (universityId ? label : `${label} (${universityShortName})`)

    const years = [...new Set(publicResources.map((resource) => resource.examYear).filter(Boolean))].sort((a, b) => b - a)

    return {
      universities: [...data.universities].sort(byName).map((u) => option(u.id, u.name)),
      faculties: data.faculties
        .filter((faculty) => !universityId || faculty.universityId === universityId)
        .sort(byName)
        .map((faculty) => option(faculty.id, withUniversity(faculty.name, universityById.get(faculty.universityId).shortName))),
      programs: data.programs
        .filter((program) => !universityId || program.universityId === universityId)
        .filter((program) => !facultyId || program.facultyId === facultyId)
        .sort(byName)
        .map((program) => option(program.id, withUniversity(program.name, universityById.get(program.universityId).shortName))),
      // Years and semesters only make sense inside one program ("Semester 1" exists in many).
      periods: programId
        ? data.periods
            .filter((period) => period.programId === programId)
            .sort((a, b) => a.number - b.number)
            .map((period) => option(period.id, period.name))
        : [],
      subjects: data.subjects
        .map(subjectView)
        .filter((subject) => !universityId || subject.university.id === universityId)
        .filter((subject) => !facultyId || subject.faculty?.id === facultyId)
        .filter((subject) => !programId || subject.programId === programId)
        .filter((subject) => !periodId || subject.periodId === periodId)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((subject) => option(subject.id, programId ? subject.name : `${subject.name} (${subject.program.shortName})`)),
      chapters: subjectId
        ? data.chapters
            .filter((chapter) => chapter.subjectId === subjectId)
            .sort((a, b) => a.number - b.number)
            .map((chapter) => option(chapter.id, `${chapter.number}. ${chapter.title}`))
        : [],
      categories: data.categories.map((category) => option(category.id, category.name)),
      examTypes: data.examTypes.map((type) => option(type.id, type.name)),
      examYears: years.map((year) => option(String(year), String(year))),
    }
  }

  /**
   * Public resource search. Returns { items, total, page, pageSize, totalPages }.
   * Only published resources are ever searched.
   */
  function searchResources({
    q = '',
    universityId,
    facultyId,
    programId,
    periodId,
    subjectId,
    chapterId,
    categoryId,
    categorySlug,
    examTypeId,
    examYear,
    sort = 'newest',
    page = 1,
    pageSize,
  } = {}) {
    const size = pageSizeFrom(pageSize)

    let rows = publicResources.map(resourceView)

    if (categorySlug) {
      const category = data.categories.find((item) => item.slug === categorySlug)
      if (!category) return paginate([], 1, size) // an unknown library has no resources
      rows = rows.filter((row) => row.categoryId === category.id)
    }
    if (universityId) rows = rows.filter((row) => row.university.id === universityId)
    if (facultyId) rows = rows.filter((row) => row.faculty?.id === facultyId)
    if (programId) rows = rows.filter((row) => row.program.id === programId)
    if (periodId) rows = rows.filter((row) => row.period.id === periodId)
    if (subjectId) rows = rows.filter((row) => row.subjectId === subjectId)
    if (chapterId) rows = rows.filter((row) => row.chapterId === chapterId)
    if (categoryId) rows = rows.filter((row) => row.categoryId === categoryId)
    if (examTypeId) rows = rows.filter((row) => row.examTypeId === examTypeId)
    if (examYear) rows = rows.filter((row) => row.examYear === Number(examYear))

    if (q) {
      rows = rows.filter((row) =>
        matchesQuery(
          [
            row.title,
            row.description,
            row.category.name,
            row.subject.name,
            row.subject.code,
            row.chapter?.title,
            row.program.name,
            row.program.shortName,
            row.university.name,
            row.university.shortName,
            row.examType?.name,
            row.examYear,
          ],
          q,
        ),
      )
    }

    rows.sort(SORTERS[sort] ?? SORTERS.newest)
    return paginate(rows, page, size)
  }

  /** One published resource plus related ones. Returns null for anything that is not published (404 for the visitor). */
  function getResource(id) {
    const resource = publicResources.find((item) => item.id === id)
    if (!resource) return null

    const programOf = (item) => subjectById.get(item.subjectId).programId
    const score = (item) =>
      (item.subjectId === resource.subjectId ? 4 : 0) +
      (item.categoryId === resource.categoryId ? 2 : 0) +
      (programOf(item) === programOf(resource) ? 1 : 0)

    const related = publicResources
      .filter((item) => item.id !== resource.id)
      .filter((item) => item.subjectId === resource.subjectId || programOf(item) === programOf(resource))
      .sort((a, b) => score(b) - score(a) || newestFirst(a, b))
      .slice(0, RELATED_LIMIT)
      .map(resourceView)

    return { resource: resourceView(resource), related }
  }

  function listLatestResources(limit = 6) {
    return [...publicResources].sort(newestFirst).slice(0, limit).map(resourceView)
  }

  // ----- pretend network: every call is asynchronous, like the real database will be -----
  const asynchronous =
    (fn) =>
    async (...args) => {
      if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs))
      return fn(...args)
    }

  return {
    listUniversities: asynchronous(listUniversities),
    getUniversity: asynchronous(getUniversity),
    listFaculties: asynchronous(listFaculties),
    getFaculty: asynchronous(getFaculty),
    listPrograms: asynchronous(listPrograms),
    getProgram: asynchronous(getProgram),
    getPeriod: asynchronous(getPeriod),
    listSubjects: asynchronous(listSubjects),
    getSubject: asynchronous(getSubject),
    listCategories: asynchronous(listCategories),
    listExamTypes: asynchronous(listExamTypes),
    getFilterOptions: asynchronous(getFilterOptions),
    searchResources: asynchronous(searchResources),
    getResource: asynchronous(getResource),
    listLatestResources: asynchronous(listLatestResources),
  }
}
