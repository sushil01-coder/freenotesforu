import { FileText } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function StudyNotes() {
  return (
    <PlaceholderPage
      title="Study Notes"
      description="The library of study notes."
      phase={2}
      icon={FileText}
      contained
    />
  )
}
