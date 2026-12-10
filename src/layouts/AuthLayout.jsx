import { Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { ArrowLeft, BookOpenCheck, Layers, Upload } from 'lucide-react'
import Logo from '../components/common/Logo'
import PageLoader from '../components/common/PageLoader'
import { SITE } from '../config/site'

const points = [
  { icon: BookOpenCheck, text: 'Browse and download study material without an account.' },
  { icon: Layers, text: 'Everything organized by university, program, semester and subject.' },
  { icon: Upload, text: 'Share your own notes. Every upload is reviewed before it is published.' },
]

/** Split-screen frame for login, registration and password recovery. */
export default function AuthLayout() {
  const { pathname } = useLocation()

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -top-32 -left-24 -z-10 size-[30rem] animate-blob rounded-full bg-primary/60 blur-3xl" />
        <div aria-hidden className="absolute -right-24 -bottom-32 -z-10 size-[28rem] animate-blob rounded-full bg-accent/50 blur-3xl [animation-delay:-6s]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-dots opacity-30" />

        <Logo inverted />

        <div>
          <h2 className="font-display text-4xl leading-tight font-bold text-white xl:text-5xl">{SITE.tagline}</h2>
          <ul className="mt-10 space-y-5">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-4 text-brand-100">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-white/15">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="pt-2 text-base">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-brand-300">Made for students across Nepal.</p>
      </aside>

      <div className="flex min-h-screen flex-col bg-surface px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-body transition hover:text-primary"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to home
          </Link>
          <div className="lg:hidden">
            <Logo />
          </div>
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div key={pathname} className="animate-fade-up">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}
