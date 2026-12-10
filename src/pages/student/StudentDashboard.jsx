import { LayoutDashboard } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function StudentDashboard() {
  return (
    <PlaceholderPage
      title="Student dashboard"
      description="Your submissions and activity at a glance."
      phase={5}
      icon={LayoutDashboard}
    />
  )
}
