import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPageList, clampPage, paginate } from './pagination.js'

const items = Array.from({ length: 30 }, (_, index) => index + 1)

test('paginate returns the right slice and totals', () => {
  const result = paginate(items, 2, 12)
  assert.deepEqual(result.items, [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24])
  assert.equal(result.total, 30)
  assert.equal(result.totalPages, 3)
  assert.equal(result.page, 2)
})

test('paginate: the last page holds the remainder', () => {
  const result = paginate(items, 3, 12)
  assert.deepEqual(result.items, [25, 26, 27, 28, 29, 30])
})

test('paginate: a page past the end falls back to the last page', () => {
  assert.equal(paginate(items, 99, 12).page, 3)
})

test('paginate: bad page values fall back to page 1', () => {
  for (const bad of [0, -4, 'abc', undefined, null, NaN]) {
    assert.equal(paginate(items, bad, 12).page, 1, `page=${String(bad)}`)
  }
})

test('paginate: an empty list has zero pages and stays on page 1', () => {
  const result = paginate([], 5, 12)
  assert.deepEqual(result, { items: [], total: 0, page: 1, pageSize: 12, totalPages: 0 })
})

test('clampPage accepts numeric strings from the URL', () => {
  assert.equal(clampPage('2', 5), 2)
  assert.equal(clampPage('9', 5), 5)
})

test('buildPageList shows first, last and neighbours with gaps', () => {
  assert.deepEqual(buildPageList(5, 12, 1), [1, 'gap-4', 4, 5, 6, 'gap-12', 12])
  assert.deepEqual(buildPageList(2, 5, 1), [1, 2, 3, 'gap-5', 5])
  assert.deepEqual(buildPageList(1, 1, 1), [1])
  assert.deepEqual(buildPageList(1, 3, 1), [1, 2, 3])
})
