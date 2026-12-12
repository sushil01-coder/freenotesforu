// Plain functions, no imports: they run in the browser AND in Node's test runner.

const UNITS = ['B', 'KB', 'MB', 'GB']

/** 3044 -> "3.0 KB". Returns "" when the size is unknown, so the page can simply leave it out. */
export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return ''
  if (bytes < 1024) return `${bytes} B`
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${value.toFixed(1)} ${UNITS[unit]}`
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC', // so "2026-01-05" shows as 5 Jan in every time zone
})

/** "2026-01-05" -> "5 Jan 2026". Returns "" for missing or invalid dates. */
export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

/** pluralize(1, 'program') -> "1 program", pluralize(3, 'program') -> "3 programs". */
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
