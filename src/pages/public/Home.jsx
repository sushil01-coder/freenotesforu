import { useNavigate } from 'react-router'
import { ClipboardList, FileQuestion, FileText, Info, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import Badge from '../../components/common/Badge'
import Card from '../../components/common/Card'
import Container from '../../components/common/Container'
import Reveal from '../../components/common/Reveal'
import SearchBar from '../../components/forms/SearchBar'
import { SITE } from '../../config/site'

const libraries = [
  { to: '/notes', label: 'Study Notes', icon: FileText },
  { to: '/previous-questions', label: 'Previous Questions', icon: FileQuestion },
  { to: '/model-questions', label: 'Model Questions', icon: ClipboardList },
]

/** Decorative "paper" used only as hero artwork. It contains no real or fake data. */
function HeroSheet({ className, rotate, delay, accent = false }) {
  return (
    <div
      aria-hidden
      className={`absolute w-56 animate-float rounded-2xl border border-line bg-white p-4 shadow-card-hover sm:w-64 ${className}`}
      style={{ '--float-rotate': rotate, animationDelay: delay }}
    >
      <div className="flex items-center gap-3">
        <div className={`grid size-10 place-items-center rounded-xl ${accent ? 'bg-brand-gradient text-white' : 'bg-brand-100 text-primary'}`}>
          <FileText className="size-5" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="h-2.5 w-3/4 rounded-full bg-brand-200" />
          <div className="h-2 w-1/2 rounded-full bg-brand-100" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-2 w-full rounded-full bg-brand-100" />
        <div className="h-2 w-11/12 rounded-full bg-brand-100" />
        <div className="h-2 w-4/5 rounded-full bg-brand-100" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[0.65rem] font-bold tracking-wider text-primary">PDF</span>
        <div className="h-2 w-12 rounded-full bg-brand-200" />
      </div>
    </div>
  )
}

/**
 * Homepage — Phase 1 DESIGN PREVIEW.
 * It shows the visual identity and motion style. The real homepage sections
 * (universities, popular programs, latest resources) are built in Phase 2 from real data.
 */
export default function Home() {
  const navigate = useNavigate()

  function handleSearch(query) {
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
  }

  return (
    <>
      <section className="relative isolate -mt-16 overflow-hidden bg-mesh pt-16">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-dots [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]"
        />
        <div aria-hidden className="absolute -top-24 -left-24 -z-10 size-96 animate-blob rounded-full bg-primary/20 blur-3xl" />
        <div aria-hidden className="absolute top-1/3 -right-24 -z-10 size-96 animate-blob rounded-full bg-accent/20 blur-3xl [animation-delay:-8s]" />

        {/* minmax(0, …) lets the columns shrink below their content's natural width (plain 1fr cannot). */}
        <Container className="grid grid-cols-[minmax(0,1fr)] items-center gap-14 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-28">
          <div className="min-w-0">
            <div className="animate-fade-up">
              <Badge tone="brand" size="lg">
                <Sparkles aria-hidden className="size-4" />
                Free for students across Nepal
              </Badge>
            </div>

            <h1 className="mt-6 animate-fade-up font-display text-4xl leading-[1.08] font-extrabold text-navy [animation-delay:80ms] sm:text-5xl lg:text-6xl">
              One Platform. <span className="text-gradient">Every Faculty.</span> Unlimited Learning.
            </h1>

            <p className="mt-6 max-w-xl animate-fade-up text-lg text-body [animation-delay:160ms]">{SITE.description}</p>

            <div className="mt-9 max-w-xl animate-fade-up [animation-delay:240ms]">
              <SearchBar size="lg" onSearch={handleSearch} />
            </div>

            <div className="mt-6 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:320ms]">
              <span className="text-sm font-medium text-muted">Browse:</span>
              {libraries.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-card-hover"
                >
                  <Icon aria-hidden className="size-4 text-brand-400 transition group-hover:text-primary" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div aria-hidden className="relative hidden h-[26rem] animate-fade-in [animation-delay:300ms] lg:block">
            <div className="absolute inset-x-6 inset-y-8 rounded-[2.5rem] bg-brand-gradient opacity-10 blur-2xl" />
            <HeroSheet className="top-0 left-4" rotate="-6deg" delay="0s" />
            <HeroSheet className="top-24 right-0" rotate="5deg" delay="-2s" accent />
            <HeroSheet className="bottom-0 left-16" rotate="-2deg" delay="-4s" />
          </div>
        </Container>
      </section>

      <Container className="pt-10">
        <Reveal>
          <Card className="flex items-start gap-4 border-dashed bg-white/70">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-primary">
              <Info aria-hidden className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-navy">Phase 1 design preview</h2>
              <p className="mt-1 text-sm text-body">
                This page shows the visual identity and motion style. The full homepage, with universities, programs and the
                latest resources from the real database, is built in Phase 2.
              </p>
            </div>
          </Card>
        </Reveal>
      </Container>
    </>
  )
}
