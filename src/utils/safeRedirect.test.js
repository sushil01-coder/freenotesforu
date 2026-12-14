import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeRedirect } from './safeRedirect.js'

test('keeps paths inside the site', () => {
  assert.equal(safeRedirect('/student/upload'), '/student/upload')
  assert.equal(safeRedirect('/notes?subject=abc#top'), '/notes?subject=abc#top')
})

test('rejects other websites and tricks', () => {
  for (const bad of ['https://evil.com', '//evil.com', '/\\evil.com', 'evil.com', 'javascript:alert(1)', '/a\nb', '']) {
    assert.equal(safeRedirect(bad), '/student', `should reject ${JSON.stringify(bad)}`)
  }
})

test('rejects non-strings and uses the given fallback', () => {
  assert.equal(safeRedirect(undefined), '/student')
  assert.equal(safeRedirect({}, '/'), '/')
})

test('never sends people back into the login screens', () => {
  assert.equal(safeRedirect('/login'), '/student')
  assert.equal(safeRedirect('/login?verified=1'), '/student')
  assert.equal(safeRedirect('/reset-password'), '/student')
  assert.equal(safeRedirect('/loginhelp'), '/loginhelp')
})
