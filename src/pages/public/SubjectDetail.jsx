import { BookOpen } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function SubjectDetail() {
  return (
    <PlaceholderPage
      title="Subject details"
      description="Chapters and resources for this subject."
      phase={2}
      icon={BookOpen}
      contained
    />
  )
}
