import { useParams } from 'react-router'
import { CalendarRange } from 'lucide-react'
import EntityCard from '../../components/cards/EntityCard'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SampleBadge from '../../components/common/SampleBadge'
import CardList from '../../features/academic/CardList'
import DetailView from '../../features/academic/DetailView'
import ResourceSection from '../../features/academic/ResourceSection'
import Section from '../../features/academic/Section'
import StatRow from '../../features/academic/StatRow'
import { useAsync } from '../../hooks/useAsync'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getProgram } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'

function Content({ data: { program, periods } }) {
  usePageTitle(`${program.name} · ${program.university.name}`)
  const unit = program.structure === 'year' ? 'Years' : 'Semesters'
  return (
    <>
      <PageHeader
        eyebrow="Program"
        title={program.name}
        description={[program.university.name, program.faculty?.name].filter(Boolean).join(' · ')}
        breadcrumbs={buildAcademicCrumbs({ university: program.university, faculty: program.faculty }, program.name)}
        actions={program.isSample ? <SampleBadge /> : undefined}
      />
      <StatRow
        stats={[
          { label: unit, value: periods.length },
          { label: 'Subjects', value: program.subjectCount },
          { label: 'Published resources', value: program.resourceCount },
        ]}
      />
      {periods.length === 0 ? (
        <EmptyState title="No semesters or years yet" description="This program has not been set up yet." />
      ) : (
        <>
          <Section title={`Choose your ${program.structure === 'year' ? 'year' : 'semester'}`} className="">
            <CardList
              label={unit}
              items={periods}
              render={(period) => (
                <EntityCard
                  to={`/programs/${program.id}/periods/${period.id}`}
                  icon={CalendarRange}
                  title={period.name}
                  stats={[
                    { count: period.subjectCount, singular: 'subject' },
                    { count: period.resourceCount, singular: 'resource' },
                  ]}
                  sample={period.isSample}
                />
              )}
            />
          </Section>
          <ResourceSection
            title="Latest resources"
            filter={{ programId: program.id }}
            searchParams={{ university: program.university.id, program: program.id }}
          />
        </>
      )}
    </>
  )
}

export default function ProgramDetail() {
  const { programId } = useParams()
  const request = useAsync(() => getProgram(programId), [programId])
  return (
    <DetailView
      request={request}
      notFound={{ title: 'Program not found', backTo: '/programs', backLabel: 'All programs' }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
