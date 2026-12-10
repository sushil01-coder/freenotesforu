import { UserPlus } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function Register() {
  return (
    <PlaceholderPage
      title="Create an account"
      description="The registration form is designed in Phase 2. Working authentication arrives in Phase 3."
      phase={2}
      icon={UserPlus}
    />
  )
}
