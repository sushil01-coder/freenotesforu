import { useParams } from 'react-router'
import { GraduationCap } from 'lucide-react'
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
import { getFaculty } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'

function Content({ data: { faculty, university, programs } }) {
  usePageTitle(`${faculty.name} · ${university.name}`)
  return (
    <>
      <PageHeader
        eyebrow="Faculty"
        title={faculty.name}
        description={university.name}
        breadcrumbs={buildAcademicCrumbs({ university }, faculty.name)}
        actions={faculty.isSample ? <SampleBadge /> : undefined}
      />
      <StatRow
        stats={[
          { label: 'Programs', value: programs.length },
          { label: 'Published resources', value: faculty.resourceCount },
        ]}
      />
      {programs.length === 0 ? (
        <EmptyState title="No programs yet" description="No programs have been added to this faculty yet." />
      ) : (
        <>
          <Section title="Programs" className="">
            <CardList
              label="Programs"
              items={programs}
              render={(program) => (
                <EntityCard
                  to={`/programs/${program.id}`}
                  icon={GraduationCap}
                  title={program.name}
                  eyebrow={program.shortName}
                  stats={[{ count: program.subjectCount, singular: 'subject' }]}
                  sample={program.isSample}
                />
              )}
            />
          </Section>
          <ResourceSection
            title="Latest resources"
            filter={{ facultyId: faculty.id }}
            searchParams={{ university: university.id, faculty: faculty.id }}
          />
        </>
      )}
    </>
  )
}

export default function FacultyDetail() {
  const { facultyId } = useParams()
  const request = useAsync(() => getFaculty(facultyId), [facultyId])
  return (
    <DetailView
      request={request}
      notFound={{ title: 'Faculty not found', backTo: '/faculties', backLabel: 'All faculties' }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
