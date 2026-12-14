// Reads and checks the two public settings the browser needs to talk to Supabase.
// Pure (no browser or React code) so it can be unit-tested.
//
//   VITE_SUPABASE_URL              the project URL, for example https://abcdefgh.supabase.co
//   VITE_SUPABASE_PUBLISHABLE_KEY  the PUBLISHABLE (formerly "anon") key. Safe to be public.
//
// Anything starting with VITE_ is copied into the public JavaScript that every visitor downloads. A SECRET key
// (service_role) placed here would give every visitor full control of the database, so this check refuses it.

function decodeJwtRole(token) {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json).role ?? null
  } catch {
    return null
  }
}

/** True for secret / privileged keys that must never reach the browser. */
export function looksLikeSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true
  return decodeJwtRole(key) === 'service_role'
}

/**
 * Returns { configured: true, url, key } when both values are present and safe,
 * { configured: false } when neither is set (backend not connected yet),
 * or { configured: false, problem: '...' } when something is set but wrong.
 */
export function readSupabaseConfig(env = {}) {
  const url = String(env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
  const key = String(env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

  if (!url && !key) return { configured: false }
  if (!url) return { configured: false, problem: 'VITE_SUPABASE_URL is missing.' }
  if (!key) return { configured: false, problem: 'VITE_SUPABASE_PUBLISHABLE_KEY is missing.' }

  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)
  if (!url.startsWith('https://') && !local) {
    return { configured: false, problem: 'VITE_SUPABASE_URL must start with https://.' }
  }
  if (looksLikeSecretKey(key)) {
    return {
      configured: false,
      problem:
        'VITE_SUPABASE_PUBLISHABLE_KEY contains a SECRET key. Never put secret keys in browser settings. ' +
        'Use the publishable (anon) key instead and rotate the secret key.',
    }
  }
  return { configured: true, url, key }
}
