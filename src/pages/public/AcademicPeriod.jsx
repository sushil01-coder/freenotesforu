import { useParams } from 'react-router'
import SubjectCard from '../../components/cards/SubjectCard'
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
import { getPeriod } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'

function Content({ data: { period, program, subjects } }) {
  usePageTitle(`${period.name} · ${program.name}`)
  return (
    <>
      <PageHeader
        eyebrow={program.name}
        title={period.name}
        description={program.university.name}
        breadcrumbs={buildAcademicCrumbs({ university: program.university, faculty: program.faculty, program }, period.name)}
        actions={period.isSample ? <SampleBadge /> : undefined}
      />
      <StatRow
        stats={[
          { label: 'Subjects', value: subjects.length },
          { label: 'Published resources', value: period.resourceCount },
        ]}
      />
      {subjects.length === 0 ? (
        <EmptyState title="No subjects yet" description={`No subjects have been added to ${period.name} yet.`} />
      ) : (
        <>
          <Section title="Subjects" className="">
            <CardList
              label="Subjects"
              items={subjects}
              render={(subject) => (
                <SubjectCard
                  to={`/subjects/${subject.id}`}
                  name={subject.name}
                  code={subject.code}
                  period={period.name}
                  resourceCount={subject.resourceCount}
                  sample={subject.isSample}
                />
              )}
            />
          </Section>
          <ResourceSection
            title="Latest resources"
            filter={{ periodId: period.id }}
            searchParams={{ university: program.university.id, program: program.id, period: period.id }}
          />
        </>
      )}
    </>
  )
}

export default function AcademicPeriod() {
  const { programId, periodId } = useParams()
  const request = useAsync(() => getPeriod(programId, periodId), [programId, periodId])
  return (
    <DetailView
      request={request}
      notFound={{
        title: 'Semester or year not found',
        description: 'It does not exist, or it does not belong to that program.',
        backTo: programId ? `/programs/${programId}` : '/programs',
        backLabel: 'Back to the program',
      }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
