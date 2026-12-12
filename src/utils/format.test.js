import test from 'node:test'
import assert from 'node:assert/strict'
import { formatDate, formatFileSize, pluralize } from './format.js'

test('formatFileSize', () => {
  assert.equal(formatFileSize(0), '0 B')
  assert.equal(formatFileSize(500), '500 B')
  assert.equal(formatFileSize(3044), '3.0 KB')
  assert.equal(formatFileSize(1048576), '1.0 MB')
  assert.equal(formatFileSize(25 * 1024 * 1024), '25.0 MB')
})

test('formatFileSize returns "" when the size is unknown or invalid', () => {
  for (const bad of [undefined, null, -1, NaN, 'abc', Infinity]) {
    assert.equal(formatFileSize(bad), '', String(bad))
  }
})

test('formatDate formats in UTC so it never shifts by time zone', () => {
  assert.equal(formatDate('2026-01-05'), '5 Jan 2026')
  assert.equal(formatDate('2026-12-31T23:59:59Z'), '31 Dec 2026')
})

test('formatDate returns "" for missing or invalid dates', () => {
  assert.equal(formatDate(null), '')
  assert.equal(formatDate(''), '')
  assert.equal(formatDate('not a date'), '')
})

test('pluralize', () => {
  assert.equal(pluralize(0, 'program'), '0 programs')
  assert.equal(pluralize(1, 'program'), '1 program')
  assert.equal(pluralize(2, 'faculty', 'faculties'), '2 faculties')
})
