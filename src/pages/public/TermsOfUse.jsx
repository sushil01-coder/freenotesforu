import { TERMS_OF_USE } from '../../config/legal'
import LegalPage from '../../features/legal/LegalPage'

export default function TermsOfUse() {
  return <LegalPage {...TERMS_OF_USE} />
}
