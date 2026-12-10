import DashboardShell from '../components/navigation/DashboardShell'
import { adminNav } from '../config/navigation'

/** Frame for the admin portal (owner and moderators). */
export default function AdminLayout() {
  return (
    <DashboardShell
      area="Admin"
      nav={adminNav}
      notice="Foundation preview: authentication and role checks arrive in Phase 3, so this area is not protected yet and shows no real data. Real authorization will be enforced by the database and backend, never by the frontend alone."
    />
  )
}
