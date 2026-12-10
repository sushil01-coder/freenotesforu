import { ClipboardList } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ModelQuestions() {
  return (
    <PlaceholderPage
      title="Model Questions"
      description="The library of model questions."
      phase={2}
      icon={ClipboardList}
      contained
    />
  )
}
