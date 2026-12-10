import { Info } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function About() {
  return (
    <PlaceholderPage
      title="About FreeNotesforU"
      description="Our mission, purpose and vision."
      phase={2}
      icon={Info}
      contained
    />
  )
}
