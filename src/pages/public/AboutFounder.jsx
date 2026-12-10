import { UserRound } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function AboutFounder() {
  return (
    <PlaceholderPage
      title="About the Founder"
      description="Founder details will be added once the owner provides them."
      phase={2}
      icon={UserRound}
      contained
    />
  )
}
