import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import AdminLayout from '../layouts/AdminLayout'
import AuthLayout from '../layouts/AuthLayout'
import PublicLayout from '../layouts/PublicLayout'
import { RequireAuth, RequireStaff } from '../features/auth/RouteGuards'
import StudentLayout from '../layouts/StudentLayout'

// Each page is loaded on demand ("code splitting"), so visitors only download
// the pages they actually open.
const Home = lazy(() => import('../pages/public/Home'))
const NotFound = lazy(() => import('../pages/public/NotFound'))
const Universities = lazy(() => import('../pages/public/Universities'))
const UniversityDetail = lazy(() => import('../pages/public/UniversityDetail'))
const Faculties = lazy(() => import('../pages/public/Faculties'))
const FacultyDetail = lazy(() => import('../pages/public/FacultyDetail'))
const Programs = lazy(() => import('../pages/public/Programs'))
const ProgramDetail = lazy(() => import('../pages/public/ProgramDetail'))
const AcademicPeriod = lazy(() => import('../pages/public/AcademicPeriod'))
const Subjects = lazy(() => import('../pages/public/Subjects'))
const SubjectDetail = lazy(() => import('../pages/public/SubjectDetail'))
const StudyNotes = lazy(() => import('../pages/public/StudyNotes'))
const PreviousQuestions = lazy(() => import('../pages/public/PreviousQuestions'))
const ModelQuestions = lazy(() => import('../pages/public/ModelQuestions'))
const SearchResults = lazy(() => import('../pages/public/SearchResults'))
const ResourceDetail = lazy(() => import('../pages/public/ResourceDetail'))
const PdfViewer = lazy(() => import('../pages/public/PdfViewer'))
const About = lazy(() => import('../pages/public/About'))
const AboutFounder = lazy(() => import('../pages/public/AboutFounder'))
const Contact = lazy(() => import('../pages/public/Contact'))
const PrivacyPolicy = lazy(() => import('../pages/public/PrivacyPolicy'))
const TermsOfUse = lazy(() => import('../pages/public/TermsOfUse'))
const Login = lazy(() => import('../pages/auth/Login'))
const Register = lazy(() => import('../pages/auth/Register'))
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword'))
const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'))
const UploadResource = lazy(() => import('../pages/student/UploadResource'))
const MySubmissions = lazy(() => import('../pages/student/MySubmissions'))
const SubmissionDetails = lazy(() => import('../pages/student/SubmissionDetails'))
const MyBookmarks = lazy(() => import('../pages/student/MyBookmarks'))
const MyReports = lazy(() => import('../pages/student/MyReports'))
const Notifications = lazy(() => import('../pages/student/Notifications'))
const MyProfile = lazy(() => import('../pages/student/MyProfile'))
const AccountSettings = lazy(() => import('../pages/student/AccountSettings'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const ResourceManagement = lazy(() => import('../pages/admin/ResourceManagement'))
const AddResource = lazy(() => import('../pages/admin/AddResource'))
const EditResource = lazy(() => import('../pages/admin/EditResource'))
const ResourceDetails = lazy(() => import('../pages/admin/ResourceDetails'))
const StudentSubmissions = lazy(() => import('../pages/admin/StudentSubmissions'))
const ModerationReview = lazy(() => import('../pages/admin/ModerationReview'))
const UniversityManagement = lazy(() => import('../pages/admin/UniversityManagement'))
const FacultyManagement = lazy(() => import('../pages/admin/FacultyManagement'))
const ProgramManagement = lazy(() => import('../pages/admin/ProgramManagement'))
const AcademicPeriodManagement = lazy(() => import('../pages/admin/AcademicPeriodManagement'))
const SubjectManagement = lazy(() => import('../pages/admin/SubjectManagement'))
const ChapterManagement = lazy(() => import('../pages/admin/ChapterManagement'))
const ExaminationTypeManagement = lazy(() => import('../pages/admin/ExaminationTypeManagement'))
const ResourceCategoryManagement = lazy(() => import('../pages/admin/ResourceCategoryManagement'))
const UserManagement = lazy(() => import('../pages/admin/UserManagement'))
const ModeratorManagement = lazy(() => import('../pages/admin/ModeratorManagement'))
const ReportsManagement = lazy(() => import('../pages/admin/ReportsManagement'))
const StorageManagement = lazy(() => import('../pages/admin/StorageManagement'))
const WebsiteSettings = lazy(() => import('../pages/admin/WebsiteSettings'))
const ModerationLogs = lazy(() => import('../pages/admin/ModerationLogs'))
const AuditLogs = lazy(() => import('../pages/admin/AuditLogs'))

// The component gallery is a developer tool. It exists only in the dev server
// and is removed from the production build.
const ComponentGallery = import.meta.env.DEV ? lazy(() => import('../pages/dev/ComponentGallery')) : null

/**
 * Every route in the application.
 *
 * /student needs a signed-in account and /admin needs a moderator or owner. Those guards only decide what the
 * interface shows. Real authorization is enforced by the database (Row Level Security), never by the frontend.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="universities" element={<Universities />} />
        <Route path="universities/:universityId" element={<UniversityDetail />} />
        <Route path="faculties" element={<Faculties />} />
        <Route path="faculties/:facultyId" element={<FacultyDetail />} />
        <Route path="programs" element={<Programs />} />
        <Route path="programs/:programId" element={<ProgramDetail />} />
        <Route path="programs/:programId/periods/:periodId" element={<AcademicPeriod />} />
        <Route path="subjects" element={<Subjects />} />
        <Route path="subjects/:subjectId" element={<SubjectDetail />} />
        <Route path="notes" element={<StudyNotes />} />
        <Route path="previous-questions" element={<PreviousQuestions />} />
        <Route path="model-questions" element={<ModelQuestions />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="resources/:resourceId" element={<ResourceDetail />} />
        <Route path="resources/:resourceId/view" element={<PdfViewer />} />
        <Route path="about" element={<About />} />
        <Route path="about/founder" element={<AboutFounder />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="terms" element={<TermsOfUse />} />
        {ComponentGallery && <Route path="dev/components" element={<ComponentGallery />} />}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Login, registration and password recovery */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>

      {/* Student portal: any signed-in account */}
      <Route element={<RequireAuth />}>
        <Route path="student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="upload" element={<UploadResource />} />
          <Route path="submissions" element={<MySubmissions />} />
          <Route path="submissions/:submissionId" element={<SubmissionDetails />} />
          <Route path="bookmarks" element={<MyBookmarks />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="settings" element={<AccountSettings />} />
        </Route>
      </Route>

      {/* Admin portal: moderators and the owner */}
      <Route element={<RequireStaff />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="resources" element={<ResourceManagement />} />
          <Route path="resources/new" element={<AddResource />} />
          <Route path="resources/:resourceId/edit" element={<EditResource />} />
          <Route path="resources/:resourceId" element={<ResourceDetails />} />
          <Route path="submissions" element={<StudentSubmissions />} />
          <Route path="submissions/:submissionId" element={<ModerationReview />} />
          <Route path="universities" element={<UniversityManagement />} />
          <Route path="faculties" element={<FacultyManagement />} />
          <Route path="programs" element={<ProgramManagement />} />
          <Route path="academic-periods" element={<AcademicPeriodManagement />} />
          <Route path="subjects" element={<SubjectManagement />} />
          <Route path="chapters" element={<ChapterManagement />} />
          <Route path="exam-types" element={<ExaminationTypeManagement />} />
          <Route path="categories" element={<ResourceCategoryManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="moderators" element={<ModeratorManagement />} />
          <Route path="reports" element={<ReportsManagement />} />
          <Route path="storage" element={<StorageManagement />} />
          <Route path="settings" element={<WebsiteSettings />} />
          <Route path="moderation-logs" element={<ModerationLogs />} />
          <Route path="audit-logs" element={<AuditLogs />} />
        </Route>
      </Route>
    </Routes>
  )
}
