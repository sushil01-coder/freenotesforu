import { Link, useNavigate } from 'react-router'
import { ArrowRight, FileText, GraduationCap, Landmark, MousePointerClick, Sparkles, Upload } from 'lucide-react'
import UniversityCard from '../../components/cards/UniversityCard'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Container from '../../components/common/Container'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Reveal from '../../components/common/Reveal'
import { SkeletonCard } from '../../components/common/Skeleton'
import SearchBar from '../../components/forms/SearchBar'
import { LIBRARIES } from '../../config/libraries'
import { SITE } from '../../config/site'
import ResourceGrid from '../../features/resources/ResourceGrid'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listLatestResources, listUniversities } from '../../services/catalog'

const libraries = Object.values(LIBRARIES).map(({ path, title, icon }) => ({ to: path, label: title, icon }))

const STEPS = [
  { icon: Landmark, title: 'Choose your university', text: 'Start with the university and faculty you study at.' },
  { icon: GraduationCap, title: 'Pick program and semester', text: 'Open your program, then your semester or year, to see its subjects.' },
  { icon: MousePointerClick, title: 'Open or download', text: 'Preview the PDF in your browser, or download it for later.' },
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

/** Heading + "view all" link used by each homepage section. */
function SectionHeader({ id, title, text, to, linkLabel }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-2xl">
        <h2 id={id} className="font-display text-2xl font-bold text-navy sm:text-3xl">{title}</h2>
        {text && <p className="mt-2 text-body">{text}</p>}
      </div>
      {to && (
        <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          {linkLabel} <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  )
}

/** Loading / error / empty / loaded handling shared by the two data-driven homepage sections. */
function DataSection({ request, emptyTitle, emptyDescription, children }) {
  const { data, error, reload } = request
  if (error) return <ErrorState onRetry={reload} />
  if (!data) {
    return (
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
        {Array.from({ length: 3 }, (_, index) => <li key={index}><SkeletonCard /></li>)}
      </ul>
    )
  }
  if (data.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />
  return children(data)
}

/** The homepage. Its universities and latest resources come from the catalog service, never from hardcoded lists. */
export default function Home() {
  usePageTitle()
  const navigate = useNavigate()
  const universities = useAsync(() => listUniversities(), [])
  const latest = useAsync(() => listLatestResources(6), [])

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

      <Container className="py-16 sm:py-20">
        <Reveal>
          <SectionHeader id="libraries-heading" title="Three libraries, one search" text="Every resource belongs to a library. Pick the one you need." />
        </Reveal>
        <ul aria-labelledby="libraries-heading" className="grid gap-5 md:grid-cols-3">
          {Object.values(LIBRARIES).map((library, index) => (
            <li key={library.path}>
              <Reveal delay={index * 80} className="h-full">
                <Card interactive className="flex h-full flex-col">
                  <div className="grid size-12 place-items-center rounded-xl bg-brand-100 text-primary transition duration-300 group-hover:bg-brand-gradient group-hover:text-white">
                    <library.icon aria-hidden className="size-6" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-navy">
                    <Link to={library.path} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                      {library.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-body">{library.description}</p>
                </Card>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>

      <section aria-labelledby="how-heading" className="bg-white/60 py-16 sm:py-20">
        <Container>
          <Reveal><SectionHeader id="how-heading" title="How it works" text="From your university to the right PDF in three steps." /></Reveal>
          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal delay={index * 80} className="h-full">
                  <Card className="h-full">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-brand-gradient font-display text-sm font-bold text-white">{index + 1}</span>
                      <Icon aria-hidden className="size-5 text-primary" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-navy">{title}</h3>
                    <p className="mt-1.5 text-sm text-body">{text}</p>
                  </Card>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Container as="section" aria-labelledby="universities-heading" className="py-16 sm:py-20">
        <SectionHeader id="universities-heading" title="Browse by university" text="Choose your university to see its faculties and programs." to="/universities" linkLabel="All universities" />
        <DataSection request={universities} emptyTitle="No universities yet" emptyDescription="Universities will appear here once they are added.">
          {(items) => (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.slice(0, 3).map((university) => (
                <li key={university.id} className="min-w-0">
                  <UniversityCard
                    to={`/universities/${university.id}`}
                    name={university.name}
                    shortName={university.shortName}
                    location={university.location}
                    programCount={university.programCount}
                    sample={university.isSample}
                  />
                </li>
              ))}
            </ul>
          )}
        </DataSection>
      </Container>

      <Container as="section" aria-labelledby="latest-heading" className="pb-16 sm:pb-20">
        <SectionHeader id="latest-heading" title="Latest resources" text="Recently published files." to="/search" linkLabel="Search everything" />
        <DataSection request={latest} emptyTitle="No resources yet" emptyDescription="Published resources will appear here.">
          {(items) => <ResourceGrid items={items} />}
        </DataSection>
      </Container>

      <Container className="pb-20">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy p-8 text-white sm:p-12">
            <div aria-hidden className="absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-primary/50 blur-3xl" />
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Have notes that could help someone?</h2>
                <p className="mt-3 text-brand-100">
                  Soon you will be able to share your own PDFs. Each one is reviewed before it is published. Uploading needs an account, which is not open yet.
                </p>
              </div>
              <Button to="/register" variant="secondary" leftIcon={Upload}>
                Preview the sign-up form
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  )
}
