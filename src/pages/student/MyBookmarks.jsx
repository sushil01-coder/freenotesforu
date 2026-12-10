import { Bookmark } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function MyBookmarks() {
  return (
    <PlaceholderPage
      title="My bookmarks"
      description="Resources you saved for later."
      phase={5}
      icon={Bookmark}
    />
  )
}
