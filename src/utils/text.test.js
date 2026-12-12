import test from 'node:test'
import assert from 'node:assert/strict'
import { matchesQuery, normalizeText } from './text.js'

test('normalizeText lowercases, strips Latin accents and collapses spaces', () => {
  assert.equal(normalizeText('  Café   Économie  '), 'cafe economie')
  assert.equal(normalizeText(null), '')
  assert.equal(normalizeText(undefined), '')
})

test('normalizeText leaves Devanagari (Nepali) text intact', () => {
  assert.equal(normalizeText('नेपाल विश्वविद्यालय'), 'नेपाल विश्वविद्यालय')
})

test('matchesQuery: an empty query matches everything', () => {
  assert.equal(matchesQuery(['anything'], ''), true)
  assert.equal(matchesQuery(['anything'], '   '), true)
})

test('matchesQuery: every typed word must appear, in any order', () => {
  const parts = ['Sample Data Structures 2025 Regular exam questions']
  assert.equal(matchesQuery(parts, 'data 2025'), true)
  assert.equal(matchesQuery(parts, '2025 DATA'), true)
  assert.equal(matchesQuery(parts, 'data 2024'), false)
})

test('matchesQuery: looks across several fields and ignores missing ones', () => {
  assert.equal(matchesQuery(['Title', null, undefined, 'Sample University A'], 'title university'), true)
  assert.equal(matchesQuery(['Title', null], 'nothing'), false)
})
