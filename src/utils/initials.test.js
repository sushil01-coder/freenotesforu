import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initials } from './initials.js'

test('uses the first letters of the first and last word', () => {
  assert.equal(initials('Sushil Baniya'), 'SB')
  assert.equal(initials('  ram   bahadur   thapa '), 'RT')
})

test('copes with one word, empty and missing names', () => {
  assert.equal(initials('madonna'), 'M')
  assert.equal(initials(''), '?')
  assert.equal(initials(undefined), '?')
})
