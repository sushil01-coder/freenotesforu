import { CalendarRange } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function AcademicPeriod() {
  return (
    <PlaceholderPage
      title="Academic year / semester"
      description="All subjects taught in this academic period."
      phase={2}
      icon={CalendarRange}
      contained
    />
  )
}
