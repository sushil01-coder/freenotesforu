import { useLocation, useParams } from 'react-router'
import { Construction } from 'lucide-react'
import Badge from './Badge'
import Card from './Card'
import Container from './Container'
import PageHeader from './PageHeader'
import Reveal from './Reveal'

/**
 * Temporary page used for every route in Phase 1. It proves the route, layout and
 * navigation work, and says honestly which phase will build the real page.
 * It shows NO sample data: the real content arrives with the real backend.
 */
export default function PlaceholderPage({
  title,
  description,
  phase,
  icon: Icon = Construction,
  eyebrow,
  contained = false,
}) {
  const { pathname } = useLocation()
  const params = useParams()
  const paramEntries = Object.entries(params).filter(([key]) => key !== '*')
  const Wrapper = contained ? Container : 'div'

  return (
    <Wrapper className={contained ? 'py-10 sm:py-14' : undefined}>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <Reveal>
        <Card className="overflow-hidden">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="relative grid size-20 shrink-0 place-items-center rounded-3xl bg-brand-gradient text-white shadow-button">
              <Icon aria-hidden className="size-9" />
              <span aria-hidden className="absolute inset-0 animate-ping rounded-3xl bg-primary/20 [animation-duration:2.6s]" />
            </div>
            <div className="min-w-0">
              <Badge tone="brand" dot>
                Planned for Phase {phase}
              </Badge>
              <h2 className="mt-3 font-display text-xl font-semibold text-navy">This page is a foundation placeholder</h2>
              <p className="mt-2 max-w-2xl text-sm text-body">
                The route, layout and navigation are working. The real content for this page is built in Phase {phase} of
                the project plan, using real data from the backend.
              </p>
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs">
                <div>
                  <dt className="font-semibold tracking-wide text-muted uppercase">Route</dt>
                  <dd className="mt-0.5 font-mono text-navy">{pathname}</dd>
                </div>
                {paramEntries.map(([key, value]) => (
                  <div key={key}>
                    <dt className="font-semibold tracking-wide text-muted uppercase">{key}</dt>
                    <dd className="mt-0.5 font-mono text-navy">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Card>
      </Reveal>
    </Wrapper>
  )
}
