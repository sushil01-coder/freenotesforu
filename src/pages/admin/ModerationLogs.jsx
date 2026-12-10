import { ClipboardCheck } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ModerationLogs() {
  return (
    <PlaceholderPage
      title="Moderation logs"
      description="A history of every review decision."
      phase={6}
      icon={ClipboardCheck}
    />
  )
}
