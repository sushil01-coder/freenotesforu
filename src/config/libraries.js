import { BookOpenCheck, ClipboardList, FileQuestion, FileText, FlaskConical, Library, NotebookPen } from 'lucide-react'

/**
 * The three public libraries. Each one is the resource search, pre-filtered to one category.
 * `categorySlug` is a stable identifier that the database will also use; the display names
 * and counts come from the catalog service.
 */
export const LIBRARIES = {
  notes: {
    path: '/notes',
    categorySlug: 'study-notes',
    title: 'Study Notes',
    icon: NotebookPen,
    eyebrow: 'Library',
    description: 'Chapter notes and study material, organized by university, program, semester and subject.',
    filterKeys: ['university', 'program', 'period', 'subject', 'chapter'],
    emptyHint: 'No study notes match these filters yet.',
  },
  'previous-questions': {
    path: '/previous-questions',
    categorySlug: 'previous-year-questions',
    title: 'Previous Questions',
    icon: FileQuestion,
    eyebrow: 'Library',
    description: 'Past exam papers. Filter by university, program, subject and exam year.',
    filterKeys: ['university', 'program', 'period', 'subject', 'year', 'examType'],
    emptyHint: 'No previous questions match these filters yet.',
  },
  'model-questions': {
    path: '/model-questions',
    categorySlug: 'model-questions',
    title: 'Model Questions',
    icon: ClipboardList,
    eyebrow: 'Library',
    description: 'Model question sets for practice before the exam.',
    filterKeys: ['university', 'program', 'period', 'subject'],
    emptyHint: 'No model questions match these filters yet.',
  },
}

/** Icon for each category slug. Unknown slugs get a generic document icon. */
const CATEGORY_ICONS = {
  'study-notes': NotebookPen,
  'previous-year-questions': FileQuestion,
  'model-questions': ClipboardList,
  assignments: BookOpenCheck,
  'practical-materials': FlaskConical,
  'reference-materials': Library,
}

export function categoryIcon(slug) {
  return CATEGORY_ICONS[slug] ?? FileText
}
