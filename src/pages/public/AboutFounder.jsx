import { Mail, TriangleAlert } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import SocialLinks from '../../components/common/SocialLinks'
import { DRAFT_FOUNDER_TEXT, FOUNDER } from '../../config/founder'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function AboutFounder() {
  usePageTitle('About the Founder')
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        eyebrow="Founder"
        title={`About ${FOUNDER.name}`}
        breadcrumbs={[{ label: 'About', to: '/about' }, { label: 'Founder' }]}
      />

      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-14">
        <figure className="mx-auto w-full max-w-xs md:mx-0">
          <div className="overflow-hidden rounded-3xl border border-line bg-white p-2 shadow-card-hover">
            <img
              src={FOUNDER.photo}
              alt={FOUNDER.photoAlt}
              width={720}
              height={960}
              className="aspect-[3/4] w-full rounded-2xl object-cover"
            />
          </div>
        </figure>

        <div className="min-w-0">
          {DRAFT_FOUNDER_TEXT && (
            <div role="note" className="mb-6 flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning">
              <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
              <p>
                <strong className="font-semibold">Draft text.</strong> This introduction was drafted from the facts the
                founder supplied and is waiting for his approval.
              </p>
            </div>
          )}

          <h2 className="font-display text-3xl font-bold text-navy">{FOUNDER.name}</h2>
          <p className="mt-1 font-semibold text-primary">{FOUNDER.role}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="brand">{FOUNDER.education}</Badge>
            <Badge tone="neutral">{FOUNDER.interests}</Badge>
          </div>

          <div className="mt-6 space-y-4 text-lg text-body">
            {FOUNDER.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>

          {FOUNDER.skills?.length > 0 && (
            <>
              <h3 className="mt-8 font-display text-lg font-semibold text-navy">Skills</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {FOUNDER.skills.map((skill) => (
                  <li key={skill}><Badge tone="neutral" size="lg">{skill}</Badge></li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-8 font-display text-lg font-semibold text-navy">Find me online</h3>
          <SocialLinks links={FOUNDER.links} className="mt-3" />

          <a
            href={`mailto:${FOUNDER.email}`}
            className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            <Mail aria-hidden className="size-5" />
            {FOUNDER.email}
          </a>
        </div>
      </div>
    </Container>
  )
}
