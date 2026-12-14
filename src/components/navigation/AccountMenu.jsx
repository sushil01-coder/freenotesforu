import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown, LayoutDashboard, LogOut, Settings, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useSignOut } from '../../hooks/useSignOut'
import { cn } from '../../utils/cn'
import { initials } from '../../utils/initials'

const itemClass =
  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy transition hover:bg-brand-100 hover:text-primary focus-visible:bg-brand-100'

/** Round avatar that opens the account menu. Shown only to signed-in people. */
export default function AccountMenu() {
  const { user, profile, role, isStaff } = useAuth()
  const signOut = useSignOut()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  // Close on Escape or when clicking elsewhere.
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const name = profile?.display_name ?? user?.email ?? 'Account'

  function handleSignOut() {
    setOpen(false)
    signOut()
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-1.5 rounded-full p-1 pr-2 transition hover:bg-brand-100"
      >
        <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">
          {initials(name)}
        </span>
        <ChevronDown aria-hidden className={cn('size-4 text-muted transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 animate-fade-in rounded-2xl border border-line bg-white p-2 shadow-pop">
          <div className="border-b border-line px-3 pt-2 pb-3">
            <p className="truncate font-display font-semibold text-navy">{name}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
            {role && <p className="mt-1.5 inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700 capitalize">{role}</p>}
          </div>
          <div className="pt-2">
            <Link role="menuitem" to="/student" className={itemClass} onClick={() => setOpen(false)}>
              <LayoutDashboard aria-hidden className="size-4.5" /> My dashboard
            </Link>
            {isStaff && (
              <Link role="menuitem" to="/admin" className={itemClass} onClick={() => setOpen(false)}>
                <ShieldCheck aria-hidden className="size-4.5" /> Admin area
              </Link>
            )}
            <Link role="menuitem" to="/student/profile" className={itemClass} onClick={() => setOpen(false)}>
              <User aria-hidden className="size-4.5" /> My profile
            </Link>
            <Link role="menuitem" to="/student/settings" className={itemClass} onClick={() => setOpen(false)}>
              <Settings aria-hidden className="size-4.5" /> Account settings
            </Link>
            <button type="button" role="menuitem" onClick={handleSignOut} className={itemClass}>
              <LogOut aria-hidden className="size-4.5" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
