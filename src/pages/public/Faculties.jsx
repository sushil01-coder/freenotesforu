import { Building2 } from 'lucide-react'
import EntityCard from '../../components/cards/EntityCard'
import DirectoryPage from '../../features/academic/DirectoryPage'
import { listFaculties } from '../../services/catalog'

export default function Faculties() {
  return (
    <DirectoryPage
      title="Faculties"
      description="Faculties group programs inside a university."
      noun="faculty"
      nounPlural="faculties"
      withUniversityFilter
      fetchItems={({ q, universityId }) => listFaculties({ q, universityId })}
      emptyDescription="No faculties have been added yet."
      renderItem={(faculty) => (
        <EntityCard
          to={`/faculties/${faculty.id}`}
          icon={Building2}
          title={faculty.name}
          lines={[faculty.university.name]}
          stats={[{ count: faculty.programCount, singular: 'program' }]}
          sample={faculty.isSample}
        />
      )}
    />
  )
}
