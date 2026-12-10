import { useId } from 'react'
import { Link } from 'react-router'
import { cn } from '../../utils/cn'

/** The FreeNotesforU mark: a folded study page on the brand gradient. */
export function LogoMark({ className }) {
  const gradientId = useId()
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={cn('size-9', className)}>
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4315D7" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
      <path d="M13 10.5h9.5L29 17v12.5a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2Z" fill="#fff" />
      <path d="M22.5 10.5V15a2 2 0 0 0 2 2H29" fill="#CFC5F7" />
      <path d="M15 22.5h10M15 26.5h6.5" stroke="#4315D7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Mark + wordmark, linking home. `inverted` is for dark backgrounds. */
export default function Logo({ to = '/', inverted = false, showWordmark = true, className, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="FreeNotesforU home"
      className={cn('group inline-flex items-center gap-2.5', className)}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
      {showWordmark && (
        <span
          className={cn(
            'font-display text-lg font-bold tracking-tight',
            inverted ? 'text-white' : 'text-navy',
          )}
        >
          FreeNotes
          <span className={inverted ? 'text-brand-300' : 'text-gradient'}>forU</span>
        </span>
      )}
    </Link>
  )
}
