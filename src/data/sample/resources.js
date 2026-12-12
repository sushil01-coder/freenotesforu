// PLACEHOLDER categories, exam types and resources. See README.md in this folder.
import { chapters, subjects } from './academic.js'

export const categories = [
  {
    id: 'sample-category-study-notes',
    slug: 'study-notes',
    name: 'Study Notes',
    description: 'Chapter-wise and complete notes for your subjects.',
  },
  {
    id: 'sample-category-previous-year-questions',
    slug: 'previous-year-questions',
    name: 'Previous Year Questions',
    description: 'Questions from past examinations, to practice the real format.',
  },
  {
    id: 'sample-category-model-questions',
    slug: 'model-questions',
    name: 'Model Questions',
    description: 'Practice question sets modelled on the exam pattern.',
  },
  {
    id: 'sample-category-assignments',
    slug: 'assignments',
    name: 'Assignments',
    description: 'Assignment briefs and worked examples.',
  },
  {
    id: 'sample-category-practical-materials',
    slug: 'practical-materials',
    name: 'Practical Materials',
    description: 'Lab sheets and practical guides.',
  },
  {
    id: 'sample-category-reference-materials',
    slug: 'reference-materials',
    name: 'Reference Materials',
    description: 'Extra reading and quick-reference sheets.',
  },
]

export const examTypes = [
  { id: 'sample-exam-regular', name: 'Regular' },
  { id: 'sample-exam-back', name: 'Back' },
  { id: 'sample-exam-model', name: 'Model' },
  { id: 'sample-exam-supplementary', name: 'Supplementary' },
]

const categoryId = (slug) => `sample-category-${slug}`
const examName = (id) => examTypes.find((type) => type.id === id).name

// Every resource points at the same clearly labelled sample PDF. Its size is the real size of that file.
const SAMPLE_FILE = {
  url: '/samples/sample-document.pdf',
  sizeBytes: 3044,
  mimeType: 'application/pdf',
  originalFilename: 'sample-document.pdf',
}

const DESCRIPTION =
  'Sample placeholder entry used to preview the layout. The attached file is a sample PDF, not real study material.'

const BASE_DATE = Date.UTC(2026, 0, 5) // 5 Jan 2026
const DAY = 86_400_000

const built = []

function add(subjectItem, slug, title, { chapterId = null, examTypeId = null, examYear = null } = {}) {
  const n = built.length
  // Every 9th is still pending review, every 13th a draft, every 17th archived. None may ever appear publicly.
  const status = n % 17 === 16 ? 'archived' : n % 13 === 12 ? 'draft' : n % 9 === 8 ? 'pending' : 'published'
  built.push({
    id: `sample-resource-${String(n + 1).padStart(3, '0')}`,
    title,
    description: DESCRIPTION,
    categoryId: categoryId(slug),
    subjectId: subjectItem.id,
    chapterId,
    examTypeId,
    examYear,
    status,
    publishedAt: status === 'published' ? new Date(BASE_DATE + n * DAY).toISOString().slice(0, 10) : null,
    sourceType: n % 3 === 0 ? 'student' : 'admin',
    file: { ...SAMPLE_FILE },
  })
}

subjects.forEach((item, index) => {
  const itsChapters = chapters.filter((chapter) => chapter.subjectId === item.id)

  if (itsChapters.length > 0) {
    itsChapters.slice(0, 3).forEach((chapter) =>
      add(item, 'study-notes', `${item.name} notes: ${chapter.title}`, { chapterId: chapter.id }),
    )
  } else {
    add(item, 'study-notes', `${item.name} complete notes`)
  }

  for (const year of [2024, 2025]) {
    add(item, 'previous-year-questions', `${item.name} ${year} ${examName('sample-exam-regular')} exam questions`, {
      examTypeId: 'sample-exam-regular',
      examYear: year,
    })
  }
  if (index % 2 === 0) {
    add(item, 'previous-year-questions', `${item.name} 2023 ${examName('sample-exam-back')} exam questions`, {
      examTypeId: 'sample-exam-back',
      examYear: 2023,
    })
  }

  add(item, 'model-questions', `${item.name} model questions, set 1`, { examTypeId: 'sample-exam-model', examYear: 2025 })

  if (index % 2 === 0) add(item, 'assignments', `${item.name} assignment brief`)
  if (index % 5 === 1) add(item, 'practical-materials', `${item.name} practical lab sheet`)
  if (index % 6 === 2) add(item, 'reference-materials', `${item.name} reference sheet`)
})

export const resources = built
