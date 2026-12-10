import { LogIn } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function Login() {
  return (
    <PlaceholderPage
      title="Log in"
      description="The sign-in form is designed in Phase 2. Working authentication arrives in Phase 3."
      phase={2}
      icon={LogIn}
    />
  )
}
