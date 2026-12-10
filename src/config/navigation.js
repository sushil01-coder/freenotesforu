import {
  Bell,
  Bookmark,
  BookOpen,
  BookText,
  CalendarRange,
  ClipboardCheck,
  FilePlus2,
  FileText,
  Flag,
  GraduationCap,
  HardDrive,
  History,
  Inbox,
  Landmark,
  LayoutDashboard,
  ListTree,
  School,
  Settings,
  Tags,
  Upload,
  User,
  UserCog,
  Users,
} from 'lucide-react'

/** Main links in the public navbar. */
export const publicNav = [
  { to: '/universities', label: 'Universities' },
  { to: '/notes', label: 'Study Notes' },
  { to: '/previous-questions', label: 'Previous Questions' },
  { to: '/model-questions', label: 'Model Questions' },
  { to: '/about', label: 'About' },
]

/** Column links in the public footer. */
export const footerNav = [
  {
    title: 'Explore',
    links: [
      { to: '/universities', label: 'Universities' },
      { to: '/programs', label: 'Programs' },
      { to: '/subjects', label: 'Subjects' },
      { to: '/search', label: 'Search resources' },
    ],
  },
  {
    title: 'Libraries',
    links: [
      { to: '/notes', label: 'Study Notes' },
      { to: '/previous-questions', label: 'Previous Questions' },
      { to: '/model-questions', label: 'Model Questions' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { to: '/about', label: 'About FreeNotesforU' },
      { to: '/about/founder', label: 'About the Founder' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Use' },
    ],
  },
]

/** Student portal sidebar. `end` makes the link active only on an exact match. */
export const studentNav = [
  {
    title: 'Overview',
    items: [{ to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Contribute',
    items: [
      { to: '/student/upload', label: 'Upload Resource', icon: Upload },
      { to: '/student/submissions', label: 'My Submissions', icon: Inbox },
    ],
  },
  {
    title: 'Library',
    items: [
      { to: '/student/bookmarks', label: 'My Bookmarks', icon: Bookmark },
      { to: '/student/reports', label: 'My Reports', icon: Flag },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/student/notifications', label: 'Notifications', icon: Bell },
      { to: '/student/profile', label: 'My Profile', icon: User },
      { to: '/student/settings', label: 'Account Settings', icon: Settings },
    ],
  },
]

/** Admin portal sidebar. */
export const adminNav = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Resources',
    items: [
      { to: '/admin/resources', label: 'Resources', icon: FileText, end: true },
      { to: '/admin/resources/new', label: 'Add Resource', icon: FilePlus2 },
      { to: '/admin/submissions', label: 'Student Submissions', icon: Inbox },
    ],
  },
  {
    title: 'Academic Structure',
    items: [
      { to: '/admin/universities', label: 'Universities', icon: Landmark },
      { to: '/admin/faculties', label: 'Faculties', icon: School },
      { to: '/admin/programs', label: 'Programs', icon: GraduationCap },
      { to: '/admin/academic-periods', label: 'Academic Periods', icon: CalendarRange },
      { to: '/admin/subjects', label: 'Subjects', icon: BookOpen },
      { to: '/admin/chapters', label: 'Chapters', icon: BookText },
      { to: '/admin/exam-types', label: 'Examination Types', icon: ListTree },
      { to: '/admin/categories', label: 'Resource Categories', icon: Tags },
    ],
  },
  {
    title: 'People & Safety',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/moderators', label: 'Moderators', icon: UserCog },
      { to: '/admin/reports', label: 'Reports', icon: Flag },
    ],
  },
  {
    title: 'Platform',
    items: [
      { to: '/admin/storage', label: 'Storage', icon: HardDrive },
      { to: '/admin/settings', label: 'Website Settings', icon: Settings },
      { to: '/admin/moderation-logs', label: 'Moderation Logs', icon: ClipboardCheck },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
    ],
  },
]
