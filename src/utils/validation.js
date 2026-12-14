// Form checks for the Phase 2 interfaces. Each function returns an object of
// { fieldName: 'error message' }. An empty object means the form is valid.
//
// IMPORTANT: this is only a convenience for the visitor (instant feedback).
// It is NOT security. Real sign-up rules are enforced by Supabase Auth.

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 72 // the limit of the password hashing used by Supabase Auth

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  const email = String(value ?? '').trim()
  if (!email) return 'Enter your email address.'
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email address, like name@example.com.'
  return ''
}

export function validateNewPassword(value) {
  const password = String(value ?? '')
  if (!password) return 'Create a password.'
  if (password.length < PASSWORD_MIN_LENGTH) return `Use at least ${PASSWORD_MIN_LENGTH} characters.`
  if (password.length > PASSWORD_MAX_LENGTH) return `Use ${PASSWORD_MAX_LENGTH} characters or fewer.`
  if (!password.trim()) return 'A password cannot be only spaces.'
  return ''
}

function required(value, message) {
  return String(value ?? '').trim() ? '' : message
}

/** Removes empty messages so `Object.keys(errors).length === 0` means "valid". */
function compact(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}

export function validateLoginForm({ email, password }) {
  return compact({
    email: validateEmail(email),
    // At login we only require something to be typed; the rules apply when creating a password.
    password: required(password, 'Enter your password.'),
  })
}

export function validateRegisterForm({ name, email, password, confirmPassword, acceptTerms }) {
  return compact({
    name: required(name, 'Enter your name.'),
    email: validateEmail(email),
    password: validateNewPassword(password),
    confirmPassword:
      !confirmPassword ? 'Type your password again.' : confirmPassword !== password ? 'The passwords do not match.' : '',
    acceptTerms: acceptTerms ? '' : 'Please accept the Terms of Use and Privacy Policy to continue.',
  })
}

export function validateForgotPasswordForm({ email }) {
  return compact({ email: validateEmail(email) })
}

/** Choosing a new password (reset link or account settings). */
export function validatePasswordChangeForm({ password, confirmPassword }) {
  return compact({
    password: validateNewPassword(password),
    confirmPassword: !confirmPassword ? 'Type your new password again.' : confirmPassword !== password ? 'The passwords do not match.' : '',
  })
}

export const DISPLAY_NAME_MAX_LENGTH = 80 // matches the database check on profiles.display_name

export function validateProfileForm({ displayName }) {
  const name = String(displayName ?? '').trim()
  return compact({
    displayName: !name ? 'Enter your name.' : name.length > DISPLAY_NAME_MAX_LENGTH ? `Use ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.` : '',
  })
}

export function validateContactForm({ name, email, subject, message }) {
  const body = String(message ?? '').trim()
  return compact({
    name: required(name, 'Enter your name.'),
    email: validateEmail(email),
    subject: required(subject, 'Enter a subject.'),
    message: !body ? 'Write your message.' : body.length < 10 ? 'Please write at least 10 characters.' : '',
  })
}
