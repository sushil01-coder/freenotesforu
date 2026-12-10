import { BookOpen } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function Subjects() {
  return (
    <PlaceholderPage
      title="Subjects"
      description="Browse subjects across programs and academic periods."
      phase={2}
      icon={BookOpen}
      contained
    />
  )
}
