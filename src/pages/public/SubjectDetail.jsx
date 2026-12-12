import { Link, useParams } from 'react-router'
import PageHeader from '../../components/common/PageHeader'
import SampleBadge from '../../components/common/SampleBadge'
import Card from '../../components/common/Card'
import DetailView from '../../features/academic/DetailView'
import ResourceSection from '../../features/academic/ResourceSection'
import Section from '../../features/academic/Section'
import StatRow from '../../features/academic/StatRow'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getSubject } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'
import { pluralize } from '../../utils/format'

function Content({ data: { subject, chapters } }) {
  usePageTitle(`${subject.name} (${subject.code})`)
  const { university, program, period } = subject
  return (
    <>
      <PageHeader
        eyebrow={subject.code}
        title={subject.name}
        description={`${program.name} · ${period.name} · ${university.name}`}
        breadcrumbs={buildAcademicCrumbs({ university, faculty: subject.faculty, program, period }, subject.name)}
        actions={subject.isSample ? <SampleBadge /> : undefined}
      />
      <StatRow
        stats={[
          { label: 'Chapters', value: chapters.length },
          { label: 'Published resources', value: subject.resourceCount },
        ]}
      />

      {chapters.length > 0 && (
        <Section title="Chapters" className="">
          <Card padded={false}>
            <ol className="divide-y divide-line">
              {chapters.map((chapter) => (
                <li key={chapter.id}>
                  <Link
                    to={`/search?${new URLSearchParams({ university: university.id, program: program.id, period: period.id, subject: subject.id, chapter: chapter.id })}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-brand-50 sm:px-6"
                  >
                    <span className="min-w-0 font-medium text-navy">
                      {chapter.number}. {chapter.title}
                    </span>
                    <span className="shrink-0 text-sm text-body">{pluralize(chapter.resourceCount, 'resource')}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </Card>
        </Section>
      )}

      <ResourceSection
        title="Resources for this subject"
        filter={{ subjectId: subject.id }}
        searchParams={{ university: university.id, program: program.id, period: period.id, subject: subject.id }}
        limit={9}
      />
    </>
  )
}

export default function SubjectDetail() {
  const { subjectId } = useParams()
  const request = useAsync(() => getSubject(subjectId), [subjectId])
  return (
    <DetailView
      request={request}
      notFound={{ title: 'Subject not found', backTo: '/subjects', backLabel: 'All subjects' }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
