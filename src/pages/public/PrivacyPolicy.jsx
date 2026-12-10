import { ShieldCheck } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function PrivacyPolicy() {
  return (
    <PlaceholderPage
      title="Privacy Policy"
      description="How FreeNotesforU handles your information."
      phase={2}
      icon={ShieldCheck}
      contained
    />
  )
}
