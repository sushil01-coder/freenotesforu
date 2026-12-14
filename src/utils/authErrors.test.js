import test from 'node:test'
import assert from 'node:assert/strict'
import { friendlyAuthError } from './authErrors.js'

test('known error codes become friendly messages', () => {
  assert.match(friendlyAuthError({ code: 'invalid_credentials' }).message, /Incorrect email or password/)
  assert.equal(friendlyAuthError({ code: 'email_not_confirmed' }).code, 'email_not_confirmed')
  assert.match(friendlyAuthError({ code: 'weak_password' }).message, /too easy/)
  assert.match(friendlyAuthError({ code: 'same_password' }).message, /different/)
})

test('rate limiting is recognised by code or by HTTP status', () => {
  assert.equal(friendlyAuthError({ code: 'over_email_send_rate_limit' }).code, 'over_email_send_rate_limit')
  assert.equal(friendlyAuthError({ status: 429 }).code, 'over_request_rate_limit')
})

test('network failures say so', () => {
  assert.equal(friendlyAuthError({ name: 'AuthRetryableFetchError', message: 'x' }).code, 'network')
  assert.equal(friendlyAuthError({ message: 'Failed to fetch' }).code, 'network')
  assert.match(friendlyAuthError({ status: 0 }).message, /internet connection/)
})

test('older errors that only carry a message are still understood', () => {
  assert.equal(friendlyAuthError({ message: 'Invalid login credentials' }).code, 'invalid_credentials')
  assert.equal(friendlyAuthError({ message: 'Email not confirmed' }).code, 'email_not_confirmed')
})

test('unknown or missing errors give a generic message and never leak technical text', () => {
  const secret = 'duplicate key value violates unique constraint "users_pkey" at db.internal:5432'
  const result = friendlyAuthError({ message: secret })
  assert.equal(result.message, 'Something went wrong. Please try again.')
  assert.ok(!result.message.includes('db.internal'))
  assert.equal(friendlyAuthError(null).code, 'unknown')
  assert.equal(friendlyAuthError(undefined).message, 'Something went wrong. Please try again.')
})
