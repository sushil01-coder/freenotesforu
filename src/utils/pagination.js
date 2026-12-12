// Plain functions, no imports: they run in the browser AND in Node's test runner.

/** Turns anything ("3", "abc", -5, undefined) into a safe page number between 1 and totalPages. */
export function clampPage(page, totalPages) {
  const parsed = Number.parseInt(page, 10)
  const wanted = Number.isFinite(parsed) ? parsed : 1
  return Math.min(Math.max(wanted, 1), Math.max(totalPages, 1))
}

/**
 * Slices a list into one page.
 * Returns the same shape the real database query will return in Phase 3,
 * so pages never need to change when the data source does.
 */
export function paginate(items, page = 1, pageSize = 12) {
  const total = items.length
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize)
  const current = clampPage(page, totalPages)
  const start = (current - 1) * pageSize
  return { items: items.slice(start, start + pageSize), total, page: current, pageSize, totalPages }
}

/** Page buttons to draw: [1, 'gap-4', 4, 5, 6, 'gap-12', 12]. Strings are "…" gaps. */
export function buildPageList(page, totalPages, siblings = 1) {
  const wanted = new Set([1, totalPages, page])
  for (let offset = 1; offset <= siblings; offset += 1) {
    wanted.add(page - offset)
    wanted.add(page + offset)
  }
  const sorted = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)

  const result = []
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push(`gap-${n}`)
    result.push(n)
  })
  return result
}
