import { PRIVACY_POLICY } from '../../config/legal'
import LegalPage from '../../features/legal/LegalPage'

export default function PrivacyPolicy() {
  return <LegalPage {...PRIVACY_POLICY} />
}
