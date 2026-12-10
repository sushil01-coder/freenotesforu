import { GraduationCap } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ProgramDetail() {
  return (
    <PlaceholderPage
      title="Program details"
      description="Academic years or semesters and subjects for this program."
      phase={2}
      icon={GraduationCap}
      contained
    />
  )
}
