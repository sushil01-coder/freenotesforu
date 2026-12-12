// The one door to the sample data. Only src/services/catalog/sampleProvider.js should import this.
import { buildPeriods, chapters, faculties, programs, subjects, universities } from './academic.js'
import { categories, examTypes, resources } from './resources.js'

/** Marks every record as sample data so the interface can label it. Real database rows will not have this flag. */
const flag = (list) => list.map((item) => ({ ...item, isSample: true }))

export const sampleData = {
  universities: flag(universities),
  faculties: flag(faculties),
  programs: flag(programs),
  periods: flag(buildPeriods(programs)),
  subjects: flag(subjects),
  chapters: flag(chapters),
  categories: flag(categories),
  examTypes: flag(examTypes),
  resources: flag(resources),
}
