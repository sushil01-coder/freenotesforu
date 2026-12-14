// After login the visitor is sent back to the page they wanted. That address comes from the URL/navigation state,
// so it must be checked: an attacker could craft a link that sends someone to another website after login ("open redirect").

/** Returns `target` only when it is a path inside this site, otherwise `fallback`. */
export function safeRedirect(target, fallback = '/student') {
  if (typeof target !== 'string') return fallback
  // Must start with a single "/". "//evil.com" and "/\evil.com" are treated by browsers as other websites.
  if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) return fallback
  // No control characters (they can hide the real destination).
  if ([...target].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return fallback
  // Never bounce back into the login screens.
  if (/^\/(login|register|forgot-password|reset-password)(\/|\?|#|$)/.test(target)) return fallback
  return target
}
