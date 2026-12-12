// Plain functions, no imports: they run in the browser AND in Node's test runner.

/**
 * Makes text comparable: lower case, no Latin accents, single spaces.
 * Devanagari (Nepali) letters are left untouched, so Nepali search keeps working.
 */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Does a record match what the visitor typed?
 * Every word they typed must appear somewhere in the record (AND search),
 * in any order: "data structures 2025" finds "Sample Data Structures 2025 Regular exam questions".
 *
 * @param {Array<string|null|undefined>} parts  the searchable text of the record
 * @param {string} query                         what the visitor typed
 */
export function matchesQuery(parts, query) {
  const terms = normalizeText(query).split(' ').filter(Boolean)
  if (terms.length === 0) return true
  const haystack = normalizeText(parts.filter(Boolean).join(' '))
  return terms.every((term) => haystack.includes(term))
}
