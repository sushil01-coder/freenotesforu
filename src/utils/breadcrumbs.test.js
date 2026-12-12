import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAcademicCrumbs } from './breadcrumbs.js'

const university = { id: 'u1', name: 'Uni' }
const faculty = { id: 'f1', name: 'Fac' }
const program = { id: 'p1', name: 'Prog' }
const period = { id: 'p1-s1', name: 'Semester 1' }
const subject = { id: 's1', name: 'Subj' }

test('the last crumb is the current page and has no link', () => {
  const crumbs = buildAcademicCrumbs({ university })
  assert.deepEqual(crumbs, [{ label: 'Universities', to: '/universities' }, { label: 'Uni' }])
})

test('builds the full chain in hierarchy order with correct links', () => {
  const crumbs = buildAcademicCrumbs({ university, faculty, program, period, subject }, 'Resource title')
  assert.deepEqual(
    crumbs.map((crumb) => crumb.to ?? null),
    ['/universities', '/universities/u1', '/faculties/f1', '/programs/p1', '/programs/p1/periods/p1-s1', '/subjects/s1', null],
  )
  assert.equal(crumbs.at(-1).label, 'Resource title')
})

test('skips missing levels (faculty is optional)', () => {
  const crumbs = buildAcademicCrumbs({ university, program }, 'Semester 1')
  assert.deepEqual(crumbs.map((c) => c.label), ['Universities', 'Uni', 'Prog', 'Semester 1'])
})

test('a period without its program is skipped (its link needs the program id)', () => {
  const crumbs = buildAcademicCrumbs({ university, period }, 'Here')
  assert.deepEqual(crumbs.map((c) => c.label), ['Universities', 'Uni', 'Here'])
})
