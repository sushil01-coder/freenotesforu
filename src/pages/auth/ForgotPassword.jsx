import { KeyRound } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ForgotPassword() {
  return (
    <PlaceholderPage
      title="Forgot password"
      description="The recovery form is designed in Phase 2. Working password recovery arrives in Phase 3."
      phase={2}
      icon={KeyRound}
    />
  )
}
