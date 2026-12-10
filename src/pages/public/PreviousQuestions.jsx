import { FileQuestion } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function PreviousQuestions() {
  return (
    <PlaceholderPage
      title="Previous Year Questions"
      description="The library of previous-year examination questions."
      phase={2}
      icon={FileQuestion}
      contained
    />
  )
}
