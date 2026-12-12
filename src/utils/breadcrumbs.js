// Plain functions, no imports: they run in the browser AND in Node's test runner.

/**
 * Builds the breadcrumb trail for the University > Faculty > Program > Period > Subject hierarchy.
 * Pass whichever parts you have. The last crumb is the current page and gets no link.
 *
 *   buildAcademicCrumbs({ university, program }, 'Semester 1')
 *   -> Universities / <university> / <program> / Semester 1
 */
export function buildAcademicCrumbs({ university, faculty, program, period, subject } = {}, currentLabel) {
  const crumbs = [{ label: 'Universities', to: '/universities' }]
  if (university) crumbs.push({ label: university.name, to: `/universities/${university.id}` })
  if (faculty) crumbs.push({ label: faculty.name, to: `/faculties/${faculty.id}` })
  if (program) crumbs.push({ label: program.name, to: `/programs/${program.id}` })
  if (program && period) crumbs.push({ label: period.name, to: `/programs/${program.id}/periods/${period.id}` })
  if (subject) crumbs.push({ label: subject.name, to: `/subjects/${subject.id}` })

  if (currentLabel) {
    crumbs.push({ label: currentLabel })
  } else {
    const last = crumbs.length - 1
    crumbs[last] = { label: crumbs[last].label }
  }
  return crumbs
}
