import SubjectCard from '../../components/cards/SubjectCard'
import DirectoryPage from '../../features/academic/DirectoryPage'
import { listSubjects } from '../../services/catalog'

export default function Subjects() {
  return (
    <DirectoryPage
      title="Subjects"
      description="Every subject, with the program and semester it belongs to."
      noun="subject"
      withUniversityFilter
      fetchItems={({ q, universityId }) => listSubjects({ q, universityId })}
      emptyDescription="No subjects have been added yet."
      renderItem={(subject) => (
        <SubjectCard
          to={`/subjects/${subject.id}`}
          name={subject.name}
          code={subject.code}
          period={`${subject.program.shortName} · ${subject.period.name}`}
          resourceCount={subject.resourceCount}
          sample={subject.isSample}
        />
      )}
    />
  )
}
