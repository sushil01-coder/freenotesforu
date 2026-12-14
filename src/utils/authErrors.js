// Turns errors from Supabase Auth into short, friendly messages for the visitor.
// Pure, so it can be unit-tested. Technical details are never shown on screen.

const BY_CODE = {
  invalid_credentials: 'Incorrect email or password.',
  email_not_confirmed: 'Please verify your email address first. Check your inbox for the link we sent you.',
  user_already_exists: 'An account with this email may already exist. Try logging in instead.',
  email_exists: 'An account with this email may already exist. Try logging in instead.',
  weak_password: 'That password is too easy to guess. Try a longer one with a mix of letters and numbers.',
  same_password: 'Your new password must be different from your current one.',
  over_request_rate_limit: 'Too many attempts. Please wait a few minutes and try again.',
  over_email_send_rate_limit: 'We have sent several emails already. Please wait a few minutes before asking for another.',
  otp_expired: 'This link has expired. Please request a new one.',
  signup_disabled: 'New sign-ups are turned off at the moment.',
  user_banned: 'This account is not available. Please contact us if you think this is a mistake.',
  session_expired: 'Your session has expired. Please log in again.',
  session_not_found: 'Your session has expired. Please log in again.',
  validation_failed: 'Please check the details you entered and try again.',
}

const GENERIC = 'Something went wrong. Please try again.'
const OFFLINE = 'We could not reach the server. Check your internet connection and try again.'

/** Returns { message, code } for any error thrown or returned by supabase-js. Never exposes raw error text. */
export function friendlyAuthError(error) {
  if (!error) return { message: GENERIC, code: 'unknown' }

  const code = error.code ?? null
  if (code && BY_CODE[code]) return { message: BY_CODE[code], code }

  if (error.status === 429) return { message: BY_CODE.over_request_rate_limit, code: 'over_request_rate_limit' }

  const offline =
    error.name === 'AuthRetryableFetchError' || error.status === 0 || /failed to fetch|network|load failed/i.test(error.message ?? '')
  if (offline) return { message: OFFLINE, code: 'network' }

  // Older error shapes have no `code`, only a message.
  if (/invalid login credentials/i.test(error.message ?? '')) return { message: BY_CODE.invalid_credentials, code: 'invalid_credentials' }
  if (/email not confirmed/i.test(error.message ?? '')) return { message: BY_CODE.email_not_confirmed, code: 'email_not_confirmed' }

  return { message: GENERIC, code: code ?? 'unknown' }
}
