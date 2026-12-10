import { Inbox } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function MySubmissions() {
  return (
    <PlaceholderPage
      title="My submissions"
      description="Track the status of everything you have uploaded."
      phase={5}
      icon={Inbox}
    />
  )
}
