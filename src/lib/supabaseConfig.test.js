import test from 'node:test'
import assert from 'node:assert/strict'
import { looksLikeSecretKey, readSupabaseConfig } from './supabaseConfig.js'

const jwt = (payload) =>
  `${btoa('{"alg":"HS256"}')}.${btoa(JSON.stringify(payload)).replace(/=+$/, '')}.signature`

test('nothing set means "not connected yet", without a problem', () => {
  assert.deepEqual(readSupabaseConfig({}), { configured: false })
  assert.deepEqual(readSupabaseConfig(), { configured: false })
})

test('a valid URL and publishable key are accepted, trailing slash removed', () => {
  const config = readSupabaseConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co/', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc' })
  assert.deepEqual(config, { configured: true, url: 'https://abc.supabase.co', key: 'sb_publishable_abc' })
})

test('the older anon JWT key is accepted', () => {
  const key = jwt({ role: 'anon' })
  assert.equal(readSupabaseConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: key }).configured, true)
})

test('only one of the two values set is a problem', () => {
  assert.match(readSupabaseConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co' }).problem, /KEY is missing/)
  assert.match(readSupabaseConfig({ VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x' }).problem, /URL is missing/)
})

test('the URL must be https (local development addresses excepted)', () => {
  const key = 'sb_publishable_x'
  assert.match(readSupabaseConfig({ VITE_SUPABASE_URL: 'http://abc.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: key }).problem, /https/)
  assert.equal(readSupabaseConfig({ VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_PUBLISHABLE_KEY: key }).configured, true)
  assert.equal(readSupabaseConfig({ VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_PUBLISHABLE_KEY: key }).configured, true)
})

test('SECRET keys are refused, in both formats', () => {
  assert.equal(looksLikeSecretKey('sb_secret_abc123'), true)
  assert.equal(looksLikeSecretKey(jwt({ role: 'service_role' })), true)
  assert.equal(looksLikeSecretKey(jwt({ role: 'anon' })), false)
  assert.equal(looksLikeSecretKey('sb_publishable_abc'), false)
  for (const key of ['sb_secret_abc123', jwt({ role: 'service_role' })]) {
    const config = readSupabaseConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: key })
    assert.equal(config.configured, false)
    assert.match(config.problem, /SECRET key/)
    assert.equal(config.key, undefined, 'a refused key must not be passed on')
  }
})

test('garbage keys do not crash the check', () => {
  assert.equal(looksLikeSecretKey('not a jwt'), false)
  assert.equal(looksLikeSecretKey('a.b.c'), false)
})
