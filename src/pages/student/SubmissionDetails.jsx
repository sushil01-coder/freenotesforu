import { Inbox } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function SubmissionDetails() {
  return (
    <PlaceholderPage
      title="Submission details"
      description="Status, review feedback and file details for one submission."
      phase={5}
      icon={Inbox}
    />
  )
}
