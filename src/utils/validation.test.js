import test from 'node:test'
import assert from 'node:assert/strict'
import {
  validateContactForm,
  validateEmail,
  validateForgotPasswordForm,
  validateLoginForm,
  validateNewPassword,
  validatePasswordChangeForm,
  validateProfileForm,
  validateRegisterForm,
} from './validation.js'

test('validateEmail accepts normal addresses and rejects bad ones', () => {
  assert.equal(validateEmail('name@example.com'), '')
  assert.equal(validateEmail('  name@example.com  '), '')
  for (const bad of ['', '   ', 'name', 'name@', '@example.com', 'name@example', 'a b@example.com', undefined]) {
    assert.notEqual(validateEmail(bad), '', `should reject ${JSON.stringify(bad)}`)
  }
})

test('validateNewPassword enforces length limits', () => {
  assert.equal(validateNewPassword('12345678'), '')
  assert.notEqual(validateNewPassword('1234567'), '')
  assert.notEqual(validateNewPassword(''), '')
  assert.notEqual(validateNewPassword('a'.repeat(73)), '')
  assert.equal(validateNewPassword('a'.repeat(72)), '')
  assert.notEqual(validateNewPassword(' '.repeat(10)), '')
})

test('login only requires a valid email and some password', () => {
  assert.deepEqual(validateLoginForm({ email: 'a@b.co', password: 'x' }), {})
  assert.deepEqual(Object.keys(validateLoginForm({ email: 'bad', password: '' })).sort(), ['email', 'password'])
})

const goodRegistration = {
  name: 'Student',
  email: 'student@example.com',
  password: 'longenough1',
  confirmPassword: 'longenough1',
  acceptTerms: true,
}

test('registration passes with valid data', () => {
  assert.deepEqual(validateRegisterForm(goodRegistration), {})
})

test('registration catches mismatched passwords', () => {
  const errors = validateRegisterForm({ ...goodRegistration, confirmPassword: 'different1' })
  assert.deepEqual(Object.keys(errors), ['confirmPassword'])
})

test('registration requires accepting the terms', () => {
  const errors = validateRegisterForm({ ...goodRegistration, acceptTerms: false })
  assert.deepEqual(Object.keys(errors), ['acceptTerms'])
})

test('registration reports every missing field at once', () => {
  const errors = validateRegisterForm({})
  assert.deepEqual(Object.keys(errors).sort(), ['acceptTerms', 'confirmPassword', 'email', 'name', 'password'])
})

test('forgot password only needs an email', () => {
  assert.deepEqual(validateForgotPasswordForm({ email: 'a@b.co' }), {})
  assert.deepEqual(Object.keys(validateForgotPasswordForm({ email: '' })), ['email'])
})

test('contact form needs name, email, subject and a real message', () => {
  assert.deepEqual(validateContactForm({ name: 'A', email: 'a@b.co', subject: 'Hi', message: 'Hello there, friend' }), {})
  assert.deepEqual(
    Object.keys(validateContactForm({ name: '', email: 'bad', subject: '', message: 'short' })).sort(),
    ['email', 'message', 'name', 'subject'],
  )
})

test('changing a password needs a valid new password typed twice', () => {
  assert.deepEqual(validatePasswordChangeForm({ password: 'longenough1', confirmPassword: 'longenough1' }), {})
  assert.deepEqual(Object.keys(validatePasswordChangeForm({ password: 'short', confirmPassword: 'short' })), ['password'])
  assert.deepEqual(Object.keys(validatePasswordChangeForm({ password: 'longenough1', confirmPassword: 'different1' })), ['confirmPassword'])
  assert.deepEqual(Object.keys(validatePasswordChangeForm({ password: 'longenough1', confirmPassword: '' })), ['confirmPassword'])
})

test('profile name is required and limited to 80 characters', () => {
  assert.deepEqual(validateProfileForm({ displayName: 'Sushil Baniya' }), {})
  assert.deepEqual(Object.keys(validateProfileForm({ displayName: '   ' })), ['displayName'])
  assert.deepEqual(Object.keys(validateProfileForm({ displayName: 'x'.repeat(81) })), ['displayName'])
})
