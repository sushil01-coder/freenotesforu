import { School } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function FacultyDetail() {
  return (
    <PlaceholderPage
      title="Faculty details"
      description="The programs that belong to this faculty."
      phase={2}
      icon={School}
      contained
    />
  )
}
