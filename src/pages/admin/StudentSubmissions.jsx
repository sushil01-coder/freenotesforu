import { Inbox } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function StudentSubmissions() {
  return (
    <PlaceholderPage
      title="Student submissions"
      description="The queue of student uploads waiting for review."
      phase={6}
      icon={Inbox}
    />
  )
}
