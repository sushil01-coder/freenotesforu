import DashboardShell from '../components/navigation/DashboardShell'
import { adminNav } from '../config/navigation'

/** Frame for the admin portal (owner and moderators). */
export default function AdminLayout() {
  return (
    <DashboardShell
      area="Admin"
      nav={adminNav}
      notice="Only moderators and the owner can open this area. What each account may actually do is enforced by the database, not by this page. The management screens are built in later phases and are still placeholders."
    />
  )
}
