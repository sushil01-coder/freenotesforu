import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Download, Eye, Flag } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Modal from '../../components/common/Modal'
import SampleBadge from '../../components/common/SampleBadge'
import Breadcrumbs from '../../components/common/Breadcrumbs'
import DetailView from '../../features/academic/DetailView'
import Section from '../../features/academic/Section'
import PdfEmbed from '../../features/resources/PdfEmbed'
import ResourceGrid from '../../features/resources/ResourceGrid'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getResource } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'
import { formatDate, formatFileSize } from '../../utils/format'

function Detail({ label, children }) {
  if (!children) return null
  return (
    <div className="py-3">
      <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-navy">{children}</dd>
    </div>
  )
}

function Content({ data: { resource, related } }) {
  usePageTitle(resource.title)
  const [reportOpen, setReportOpen] = useState(false)
  const { university, faculty, program, period, subject, chapter, category, examType, file } = resource

  return (
    <>
      <Breadcrumbs
        className="mb-6"
        items={buildAcademicCrumbs({ university, faculty, program, period, subject }, resource.title)}
      />

      <header className="mb-8 max-w-4xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone="brand">{category.name}</Badge>
          {resource.examYear && <Badge tone="neutral">{resource.examYear}</Badge>}
          {resource.isSample && <SampleBadge />}
        </div>
        <h1 className="font-display text-3xl font-bold text-navy sm:text-4xl">{resource.title}</h1>
        {resource.description && <p className="mt-3 text-base text-body sm:text-lg">{resource.description}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button to={`/resources/${resource.id}/view`} leftIcon={Eye}>
            View full screen
          </Button>
          <Button href={file.url} download variant="secondary" leftIcon={Download}>
            Download PDF
          </Button>
          <Button variant="ghost" leftIcon={Flag} onClick={() => setReportOpen(true)}>
            Report a problem
          </Button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <PdfEmbed src={file.url} title={resource.title} className="h-[70vh] min-h-[28rem]" />

        <aside aria-label="Resource details">
          <Card>
            <h2 className="font-display text-lg font-semibold text-navy">Details</h2>
            <dl className="mt-2 divide-y divide-line">
              <Detail label="University">
                <Link className="hover:text-primary hover:underline" to={`/universities/${university.id}`}>
                  {university.name}
                </Link>
              </Detail>
              <Detail label="Faculty">
                {faculty && (
                  <Link className="hover:text-primary hover:underline" to={`/faculties/${faculty.id}`}>
                    {faculty.name}
                  </Link>
                )}
              </Detail>
              <Detail label="Program">
                <Link className="hover:text-primary hover:underline" to={`/programs/${program.id}`}>
                  {program.name}
                </Link>
              </Detail>
              <Detail label={program.structure === 'year' ? 'Year' : 'Semester'}>
                <Link
                  className="hover:text-primary hover:underline"
                  to={`/programs/${program.id}/periods/${period.id}`}
                >
                  {period.name}
                </Link>
              </Detail>
              <Detail label="Subject">
                <Link className="hover:text-primary hover:underline" to={`/subjects/${subject.id}`}>
                  {subject.name} ({subject.code})
                </Link>
              </Detail>
              <Detail label="Chapter">{chapter && `${chapter.number}. ${chapter.title}`}</Detail>
              <Detail label="Exam type">{examType?.name}</Detail>
              <Detail label="File">
                {[formatFileSize(file.sizeBytes), 'PDF'].filter(Boolean).join(' · ')}
              </Detail>
              <Detail label="Published">{formatDate(resource.publishedAt)}</Detail>
            </dl>
          </Card>
        </aside>
      </div>

      {related.length > 0 && (
        <Section title="Related resources">
          <ResourceGrid items={related} />
        </Section>
      )}

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report a problem"
        description="Reporting is not available yet."
        footer={<Button onClick={() => setReportOpen(false)}>Close</Button>}
      >
        <p className="text-sm text-body">
          Reports are saved by the platform's backend, which arrives in a later phase, so nothing can be sent from this
          button yet. For now, please use the <Link to="/contact" className="font-semibold text-primary underline">contact page</Link>{' '}
          to tell us about a file that is wrong, broken or should not be public.
        </p>
      </Modal>
    </>
  )
}

export default function ResourceDetail() {
  const { resourceId } = useParams()
  const request = useAsync(() => getResource(resourceId), [resourceId])
  return (
    <DetailView
      request={request}
      notFound={{
        title: 'Resource not found',
        description: 'It may have been removed, or it has not been published.',
        backTo: '/search',
        backLabel: 'Search resources',
      }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
