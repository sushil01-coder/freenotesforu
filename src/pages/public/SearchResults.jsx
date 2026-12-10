import { Search } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function SearchResults() {
  return (
    <PlaceholderPage
      title="Search results"
      description="Search and filter resources. Real search is completed in Phase 7."
      phase={2}
      icon={Search}
      contained
    />
  )
}
