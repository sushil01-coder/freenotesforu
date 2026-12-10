import { ScrollText } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function TermsOfUse() {
  return (
    <PlaceholderPage
      title="Terms of Use"
      description="The rules for using FreeNotesforU."
      phase={2}
      icon={ScrollText}
      contained
    />
  )
}
