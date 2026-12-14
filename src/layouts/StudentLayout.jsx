import DashboardShell from '../components/navigation/DashboardShell'
import { studentNav } from '../config/navigation'

/** Frame for the student portal (dashboard, uploads, bookmarks…). */
export default function StudentLayout() {
  return (
    <DashboardShell
      area="Student"
      nav={studentNav}
      notice="Your account is working. The pages in this area are built step by step in later phases, so most of them are still placeholders."
    />
  )
}
