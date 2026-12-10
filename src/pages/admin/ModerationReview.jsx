import { ClipboardCheck } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ModerationReview() {
  return (
    <PlaceholderPage
      title="Moderation review"
      description="Preview, approve, reject or request changes."
      phase={6}
      icon={ClipboardCheck}
    />
  )
}
