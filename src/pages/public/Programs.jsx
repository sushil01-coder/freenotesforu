import { GraduationCap } from 'lucide-react'
import EntityCard from '../../components/cards/EntityCard'
import DirectoryPage from '../../features/academic/DirectoryPage'
import { listPrograms } from '../../services/catalog'

export default function Programs() {
  return (
    <DirectoryPage
      title="Programs"
      description="Find your degree program, then pick your semester or year."
      noun="program"
      withUniversityFilter
      fetchItems={({ q, universityId }) => listPrograms({ q, universityId })}
      emptyDescription="No programs have been added yet."
      renderItem={(program) => (
        <EntityCard
          to={`/programs/${program.id}`}
          icon={GraduationCap}
          title={program.name}
          eyebrow={program.shortName}
          lines={[program.university.name, program.faculty?.name]}
          stats={[{ count: program.subjectCount, singular: 'subject' }]}
          sample={program.isSample}
        />
      )}
    />
  )
}
