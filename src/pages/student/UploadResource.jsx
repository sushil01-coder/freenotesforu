import { Upload } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function UploadResource() {
  return (
    <PlaceholderPage
      title="Upload resource"
      description="Share a PDF with other students. It is reviewed before it is published."
      phase={5}
      icon={Upload}
    />
  )
}
