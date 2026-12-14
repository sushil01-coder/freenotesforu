import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Menu, Search, X } from 'lucide-react'
import Button from '../common/Button'
import Container from '../common/Container'
import Logo from '../common/Logo'
import AccountMenu from './AccountMenu'
import { publicNav } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'
import { useSignOut } from '../../hooks/useSignOut'
import { useScrolled } from '../../hooks/useScrolled'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/cn'

const desktopLink = ({ isActive }) =>
  cn(
    'rounded-lg px-3.5 py-2 text-sm font-semibold transition',
    isActive ? 'bg-brand-100 text-primary' : 'text-body hover:bg-brand-100/70 hover:text-primary',
  )

const mobileLink = ({ isActive }) =>
  cn(
    'block rounded-xl px-4 py-3 text-base font-semibold transition',
    isActive ? 'bg-brand-100 text-primary' : 'text-navy hover:bg-brand-50',
  )

/** Top navigation for the public site. Becomes frosted glass once you scroll. */
export default function Navbar() {
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)
  const { status, isStaff } = useAuth()
  const signOut = useSignOut()
  const signedIn = status === 'signedIn'
  // While the saved session is being checked, show neither "Log in" nor the account menu, so nothing flickers.
  const checking = status === 'loading'

  useScrollLock(open)

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const close = () => setOpen(false)

  function handleSignOut() {
    close()
    signOut()
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-all duration-300',
        scrolled || open ? 'glass border-line shadow-card' : 'border-transparent bg-transparent',
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo onClick={close} />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {publicNav.map((item) => (
            <NavLink key={item.to} to={item.to} className={desktopLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/search"
            aria-label="Search resources"
            className="grid size-10 place-items-center rounded-xl text-body transition hover:bg-brand-100 hover:text-primary"
          >
            <Search aria-hidden className="size-5" />
          </Link>
          {/* Wrapped in a div: hiding a Button through its own className would fight its built-in display class. */}
          {signedIn && <AccountMenu />}
          {!signedIn && !checking && (
            <div className="hidden items-center gap-2 sm:flex">
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/register" size="sm">
                Sign up
              </Button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 place-items-center rounded-xl text-navy transition hover:bg-brand-100 lg:hidden"
          >
            {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="mobile-nav" className="animate-fade-in border-t border-line lg:hidden">
          <Container className="max-h-[calc(100vh-4rem)] overflow-y-auto py-4">
            <nav aria-label="Mobile" className="space-y-1">
              {publicNav.map((item) => (
                <NavLink key={item.to} to={item.to} className={mobileLink} onClick={close}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            {signedIn && (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
                <Button to={isStaff ? '/admin' : '/student'} variant="secondary" onClick={close}>
                  {isStaff ? 'Admin area' : 'My dashboard'}
                </Button>
                <Button onClick={handleSignOut}>Log out</Button>
              </div>
            )}
            {!signedIn && !checking && (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
                <Button to="/login" variant="secondary" onClick={close}>
                  Log in
                </Button>
                <Button to="/register" onClick={close}>
                  Sign up
                </Button>
              </div>
            )}
          </Container>
        </div>
      )}
    </header>
  )
}
