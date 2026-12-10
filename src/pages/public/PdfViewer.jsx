import { ScanSearch } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function PdfViewer() {
  return (
    <PlaceholderPage
      title="PDF viewer"
      description="Preview a published PDF in the browser."
      phase={2}
      icon={ScanSearch}
      contained
    />
  )
}
