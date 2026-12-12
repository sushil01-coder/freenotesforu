import UniversityCard from '../../components/cards/UniversityCard'
import DirectoryPage from '../../features/academic/DirectoryPage'
import { listUniversities } from '../../services/catalog'

export default function Universities() {
  return (
    <DirectoryPage
      title="Universities"
      description="Choose your university to see its faculties, programs and subjects."
      noun="university"
      nounPlural="universities"
      fetchItems={({ q }) => listUniversities({ q })}
      emptyDescription="No universities have been added yet."
      renderItem={(university) => (
        <UniversityCard
          to={`/universities/${university.id}`}
          name={university.name}
          shortName={university.shortName}
          location={university.location}
          programCount={university.programCount}
          sample={university.isSample}
        />
      )}
    />
  )
}
