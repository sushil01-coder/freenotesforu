import { TriangleAlert } from 'lucide-react'
import Container from '../../components/common/Container'
import PageHeader from '../../components/common/PageHeader'
import { usePageTitle } from '../../hooks/usePageTitle'

/**
 * Layout for the Privacy Policy and Terms of Use. While `draft` is true it shows a visible notice,
 * because these texts have not been reviewed by the owner or by a legal professional.
 */
export default function LegalPage({ title, intro, sections, draft = true }) {
  usePageTitle(title)
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader eyebrow="Legal" title={title} description={intro} breadcrumbs={[{ label: title }]} />

      {draft && (
        <div role="note" className="mb-10 flex max-w-3xl items-start gap-3 rounded-2xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong className="font-semibold">Draft text.</strong> This page was drafted to show the layout and has not
            been approved by the owner or reviewed by a lawyer. Items in [square brackets] are placeholders that must be
            filled in before launch.
          </p>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-2 text-sm">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-body transition hover:text-primary">
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-3xl space-y-10">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold text-navy">{section.heading}</h2>
              <div className="mt-3 space-y-3 text-body">
                {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
                {section.items && (
                  <ul className="list-disc space-y-1.5 pl-5">
                    {section.items.map((text) => <li key={text}>{text}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </article>
      </div>
    </Container>
  )
}
