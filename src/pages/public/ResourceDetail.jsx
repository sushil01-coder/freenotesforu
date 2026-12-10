import { FileText } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ResourceDetail() {
  return (
    <PlaceholderPage
      title="Resource details"
      description="Details, preview and download for one resource."
      phase={2}
      icon={FileText}
      contained
    />
  )
}
