import { Info } from 'lucide-react'

/** Honest notice shown on the sign-in forms while there is no backend. */
export default function AuthNotice({ children }) {
  return (
    <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl border border-info/25 bg-info/10 p-4 text-sm text-info">
      <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p>{children}</p>
    </div>
  )
}

export const ACCOUNTS_NOT_READY =
  'Accounts are not available yet: this is a preview of the form. We checked what you typed, but nothing was sent or saved, and you are not signed in. Working accounts arrive in a later phase.'
