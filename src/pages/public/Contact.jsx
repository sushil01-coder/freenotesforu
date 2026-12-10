import { Mail } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function Contact() {
  return (
    <PlaceholderPage
      title="Contact"
      description="Get in touch with the FreeNotesforU team."
      phase={2}
      icon={Mail}
      contained
    />
  )
}
