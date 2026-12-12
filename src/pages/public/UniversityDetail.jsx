import { useParams } from 'react-router'
import { Building2, GraduationCap } from 'lucide-react'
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
import { getUniversity } from '../../services/catalog'
import { buildAcademicCrumbs } from '../../utils/breadcrumbs'

function Content({ data: { university, faculties, programs } }) {
  usePageTitle(university.name)
  return (
    <>
      <PageHeader
        eyebrow="University"
        title={university.name}
        description={[university.location, university.description].filter(Boolean).join(' · ')}
        breadcrumbs={buildAcademicCrumbs({ university })}
        actions={university.isSample ? <SampleBadge /> : undefined}
      />
      <StatRow
        stats={[
          { label: 'Faculties', value: faculties.length },
          { label: 'Programs', value: programs.length },
          { label: 'Published resources', value: university.resourceCount },
        ]}
      />

      {faculties.length === 0 && programs.length === 0 ? (
        <EmptyState
          title="Nothing added yet"
          description="No faculties or programs have been added to this university yet."
        />
      ) : (
        <>
          {faculties.length > 0 && (
            <Section title="Faculties" className="">
              <CardList
                label="Faculties"
                items={faculties}
                render={(faculty) => (
                  <EntityCard
                    to={`/faculties/${faculty.id}`}
                    icon={Building2}
                    title={faculty.name}
                    stats={[{ count: faculty.programCount, singular: 'program' }]}
                    sample={faculty.isSample}
                  />
                )}
              />
            </Section>
          )}
          {programs.length > 0 && (
            <Section title="Programs">
              <CardList
                label="Programs"
                items={programs}
                render={(program) => (
                  <EntityCard
                    to={`/programs/${program.id}`}
                    icon={GraduationCap}
                    title={program.name}
                    eyebrow={program.shortName}
                    lines={[program.faculty?.name]}
                    stats={[{ count: program.subjectCount, singular: 'subject' }]}
                    sample={program.isSample}
                  />
                )}
              />
            </Section>
          )}
          <ResourceSection
            title="Latest resources"
            filter={{ universityId: university.id }}
            searchParams={{ university: university.id }}
          />
        </>
      )}
    </>
  )
}

export default function UniversityDetail() {
  const { universityId } = useParams()
  const request = useAsync(() => getUniversity(universityId), [universityId])
  return (
    <DetailView
      request={request}
      notFound={{ title: 'University not found', backTo: '/universities', backLabel: 'All universities' }}
    >
      {(data) => <Content data={data} />}
    </DetailView>
  )
}
