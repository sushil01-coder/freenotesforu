import DashboardShell from '../components/navigation/DashboardShell'
import { studentNav } from '../config/navigation'

/** Frame for the student portal (dashboard, uploads, bookmarks…). */
export default function StudentLayout() {
  return (
    <DashboardShell
      area="Student"
      nav={studentNav}
      notice="Foundation preview: sign-in and access control are added in Phase 3, so this area is not protected yet and shows no real data."
    />
  )
}
