// The ONE place pages get their academic data and resources from.
//
// Pages import from here and nowhere else. When real content can be entered (Phase 4 admin tools), this file switches from the sample data to the real
// Supabase database; the Phase 3 migrations already exist. No page needs to change, because the function names and the shapes they return stay the same.
import { createSampleProvider } from './sampleProvider.js'

/** True while the site shows placeholder data. Drives the "Preview mode" banner and the "Sample" badges. */
export const IS_SAMPLE_DATA = true

// A short pretend delay so loading skeletons are visible while developing. The real database is naturally slow enough.
const provider = createSampleProvider({ latencyMs: 250 })

/**
 * Development-only switch used by the browser tests to prove the error screens work:
 * set `window.__catalogShouldFail = () => true` in the console. Removed from production builds.
 */
function guard(fn) {
  if (!import.meta.env.DEV) return fn
  return async (...args) => {
    if (globalThis.__catalogShouldFail?.()) throw new Error('Simulated failure (development only).')
    return fn(...args)
  }
}

export const listUniversities = guard(provider.listUniversities)
export const getUniversity = guard(provider.getUniversity)
export const listFaculties = guard(provider.listFaculties)
export const getFaculty = guard(provider.getFaculty)
export const listPrograms = guard(provider.listPrograms)
export const getProgram = guard(provider.getProgram)
export const getPeriod = guard(provider.getPeriod)
export const listSubjects = guard(provider.listSubjects)
export const getSubject = guard(provider.getSubject)
export const listCategories = guard(provider.listCategories)
export const listExamTypes = guard(provider.listExamTypes)
export const getFilterOptions = guard(provider.getFilterOptions)
export const searchResources = guard(provider.searchResources)
export const getResource = guard(provider.getResource)
export const listLatestResources = guard(provider.listLatestResources)
