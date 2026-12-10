import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { ArrowUpRight, Info, Menu, User, X } from 'lucide-react'
import Badge from '../common/Badge'
import Button from '../common/Button'
import Logo from '../common/Logo'
import PageLoader from '../common/PageLoader'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/cn'

const itemClass = ({ isActive }) =>
  cn(
    'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition duration-200',
    isActive
      ? 'bg-brand-gradient text-white shadow-button'
      : 'text-body hover:translate-x-0.5 hover:bg-brand-100 hover:text-primary',
  )

function SidebarContent({ nav, area, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <Logo onClick={onNavigate} />
      </div>
      <nav aria-label={`${area} navigation`} className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
        {nav.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3.5 font-display text-[0.68rem] font-semibold tracking-widest text-muted uppercase">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} className={itemClass} onClick={onNavigate}>
                    <Icon aria-hidden className="size-4.5 shrink-0" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}

/**
 * Shared frame for the Student and Admin areas: fixed sidebar on desktop,
 * slide-in drawer on phones/tablets, top bar, and a content area.
 */
export default function DashboardShell({ area, nav, notice }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { pathname } = useLocation()
  const drawerRef = useRef(null)

  useScrollLock(drawerOpen)

  useEffect(() => {
    if (!drawerOpen) return undefined
    drawerRef.current?.focus()
    const onKeyDown = (event) => event.key === 'Escape' && setDrawerOpen(false)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#dashboard-content"
        className="sr-only z-[70] rounded-lg bg-white px-4 py-2 font-semibold text-primary shadow-card focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-line bg-white lg:block">
        <SidebarContent nav={nav} area={area} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div aria-hidden className="absolute inset-0 animate-fade-in bg-navy/55 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${area} navigation menu`}
            tabIndex={-1}
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-in-left bg-white shadow-pop outline-none"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 grid size-9 place-items-center rounded-xl text-muted transition hover:bg-brand-100 hover:text-primary"
            >
              <X aria-hidden className="size-5" />
            </button>
            <SidebarContent nav={nav} area={area} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="grid size-10 place-items-center rounded-xl text-navy transition hover:bg-brand-100 lg:hidden"
            >
              <Menu aria-hidden className="size-6" />
            </button>
            <Badge tone="brand">{area} area</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button to="/" variant="ghost" size="sm" rightIcon={ArrowUpRight}>
              View public site
            </Button>
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-brand-100 text-primary"
              title="Account menu arrives with authentication"
            >
              <User className="size-4.5" />
            </span>
          </div>
        </header>

        {notice && (
          <div
            role="note"
            className="flex items-start gap-3 border-b border-brand-200 bg-brand-100/70 px-4 py-3 text-sm text-brand-800 sm:px-6 lg:px-8"
          >
            <Info aria-hidden className="mt-0.5 size-4.5 shrink-0" />
            <p>{notice}</p>
          </div>
        )}

        <main id="dashboard-content" className="flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <div key={pathname} className="animate-fade-up">
              <Suspense fallback={<PageLoader />}>
                <Outlet />
              </Suspense>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
