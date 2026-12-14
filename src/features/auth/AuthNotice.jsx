import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { cn } from '../../utils/cn'

const TONES = {
  info: { icon: Info, box: 'border-info/25 bg-info/10 text-info', role: 'status' },
  success: { icon: CircleCheck, box: 'border-success/25 bg-success/10 text-success', role: 'status' },
  error: { icon: CircleAlert, box: 'border-danger/25 bg-danger/10 text-danger', role: 'alert' },
}

/** Message box for the account forms. Errors use role="alert" so screen readers announce them at once. */
export default function AuthNotice({ tone = 'info', className, children }) {
  const { icon: Icon, box, role } = TONES[tone]
  return (
    <div role={role} className={cn('mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm', box, className)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 space-y-2">{children}</div>
    </div>
  )
}

export const ACCOUNTS_NOT_READY =
  'Accounts are not available on this site yet: it has not been connected to its account service. We checked what you typed, but nothing was sent or saved, and you are not signed in.'
