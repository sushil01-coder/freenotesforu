# FreeNotesforU — Complete Product Requirements and Technical Specification

**Product:** FreeNotesforU
**Tagline:** One Platform. Every Faculty. Unlimited Learning.
**Target market:** Students across Nepal
**Product type:** Educational resource-sharing platform
**Initial release:** Public educational resource library with optional student contributions and administrator moderation.

---

# 1. PRODUCT VISION

FreeNotesforU is a centralized educational platform where students from different universities, faculties and academic programs across Nepal can discover, preview and download study materials.

The platform will organize educational resources by university, faculty, program, academic year or semester, subject and chapter.

It will provide:

- Study notes
- Previous-year examination questions
- Model questions
- Assignments
- Practical materials
- Reference materials

The main objective is to make educational resources accessible, organized and freely available to students.

Registered students can optionally contribute their own educational resources. However, student uploads must be reviewed and approved by an administrator or authorized moderator before becoming public.

The platform must be a real, functional full-stack application, not just a static dashboard design.

# 2. FINAL PRODUCT DECISIONS

| Decision              | Final choice                                     |
| --------------------- | ------------------------------------------------ |
| Product name          | FreeNotesforU                                    |
| Tagline               | One Platform. Every Faculty. Unlimited Learning. |
| Audience              | Students across Nepal                            |
| University support    | All Nepalese universities and institutions       |
| Public browsing       | No account required                              |
| Public downloads      | No account required                              |
| Student contributions | Optional                                         |
| Registration          | Anyone with a verified email                     |
| Initial file format   | PDF only                                         |
| Maximum PDF size      | 25 MB                                            |
| Database              | Supabase PostgreSQL                              |
| Authentication        | Supabase Auth                                    |
| PDF object storage    | Cloudflare R2                                    |
| PDF delivery          | Public links for approved PDFs                   |
| Pending files         | Private                                          |
| Backend functions     | Supabase Edge Functions                          |
| Frontend              | React + Vite                                     |
| Language              | JavaScript initially                             |
| Version control       | Git + GitHub                                     |
| Hosting               | Vercel or Cloudflare Pages                       |
| Future learning tools | Phase 2                                          |

# 3. USER ROLES

## 3.1 Visitor

Visitors do not need an account.

They can:

- Browse the homepage.
- Explore universities and programs.
- Browse subjects.
- Search educational resources.
- Filter resources.
- Preview published PDFs.
- Download published PDFs.
- Read the About and Founder pages.
- Contact the platform.

They cannot:

- Upload resources.
- Access pending submissions.
- Access student dashboards.
- Manage platform content.

## 3.2 Student

A student must register and verify their email address.

Students can:

- Access the student dashboard.
- Manage their profile.
- Upload educational PDFs.
- View their own submissions.
- Track submission status.
- View rejection reasons or requested changes.
- Bookmark resources.
- Report inappropriate resources.
- Receive notifications.
- Manage account settings.

Students cannot:

- Publish resources directly.
- Approve their own submissions.
- Access another student's private submissions.
- Assign themselves moderator or owner permissions.
- Access private R2 objects belonging to other users.

## 3.3 Moderator

Moderators are appointed by the owner.

Their permissions are configurable.

Possible permissions:

- Review submissions.
- Preview pending PDFs.
- Approve resources.
- Reject submissions.
- Request changes.
- Review reports.
- Unpublish resources if authorized.

Moderators cannot:

- Appoint owners.
- Promote themselves.
- Modify privileged security settings.
- Access operations outside their assigned permissions.

## 3.4 Owner

The owner is the super-administrator.

The owner can:

- Manage all resources.
- Upload educational materials.
- Manage universities and academic structures.
- Manage students.
- Appoint and revoke moderators.
- Configure moderator permissions.
- Manage reports.
- Manage website settings.
- Manage storage and resource metadata.
- Review audit and moderation logs.

Owner privileges must be protected by backend authorization.

# 4. TECHNOLOGY ARCHITECTURE

## Frontend

- React
- Vite
- JavaScript
- React Router
- Tailwind CSS or a consistent reusable styling system
- Lucide React icons

## Backend

- Supabase PostgreSQL
- Supabase Auth
- Supabase Row Level Security
- Supabase Edge Functions
- Cloudflare R2
- R2 S3-compatible API

## Deployment

- Git
- GitHub
- Vercel or Cloudflare Pages
- Supabase managed backend
- Cloudflare R2 object storage

Do not introduce an unrelated database or second backend without explicit approval.

# 5. CLOUDFLARE R2 STORAGE ARCHITECTURE

Cloudflare R2 is the primary storage service for all PDF files.

Do not store PDF binary data in PostgreSQL.

Do not use Supabase Storage as the primary PDF library.

PostgreSQL stores resource information and file metadata. R2 stores the actual PDF objects.

## 5.1 R2 buckets

Create two separate buckets:

### Private bucket

Name: `freenotes-pending`

Purpose:

- Student submissions awaiting review.
- Rejected submissions retained temporarily.
- Other unpublished or quarantined documents.

Rules:

- Private bucket.
- No public access.
- Access through authorized backend operations and short-lived signed URLs.
- Students cannot access other students' files.

### Published bucket

Name: `freenotes-published`

Purpose:

- Approved educational PDFs.
- Public administrator-uploaded PDFs.
- Public resources approved for publication.

Rules:

- Public delivery enabled through a configured custom domain.
- Only approved resources can be placed here.
- No pending or rejected files.
- Use unique object keys.
- Do not allow public uploads or public overwrites.

## 5.2 PDF delivery decision

The final decision is:

**Option A — Public PDF links.**

Once a resource is approved and published, anyone can access its PDF through a public URL without logging in.

For example:

`https://files.example.com/resources/2026/unique-resource-id.pdf`

The actual domain must be configured by the owner. Do not invent or hardcode a production domain.

Pending and rejected files must remain private.

## 5.3 Database file metadata

Store these fields in PostgreSQL:

- id
- resource_id or submission_id
- storage_provider
- storage_bucket
- storage_key
- public_url, when published
- original_filename
- mime_type
- file_size
- checksum, when available
- etag, when useful
- upload_status
- created_at
- updated_at

The canonical file identifier must be the storage key, not only the public URL.

The public URL may be stored for convenient delivery, but it must be derived from a configurable public base domain and storage key.

Do not construct public URLs using arbitrary user input.

## 5.4 Upload workflow

1. Student signs in using Supabase Auth.
2. Frontend requests upload authorization.
3. A Supabase Edge Function verifies the authenticated student and permissions.
4. The function generates a unique object key.
5. The function creates a short-lived presigned R2 upload URL.
6. Browser uploads the PDF directly to R2.
7. Backend verifies object existence, actual size and file content.
8. Backend verifies the PDF signature and content type.
9. Submission metadata is saved in PostgreSQL.
10. Submission status becomes `pending`.
11. The pending object remains private.

Do not rely only on frontend validation.

## 5.5 Approval workflow

When an authorized moderator approves a submission:

1. Verify the moderator's permission server-side.
2. Verify the pending submission exists.
3. Verify the pending R2 object exists.
4. Copy the verified PDF into the published R2 bucket.
5. Verify the destination object.
6. Create or update the published resource record.
7. Store the published storage key and public URL.
8. Mark the submission as approved.
9. Record reviewer identity and timestamps.
10. Notify the student.
11. Apply the retention policy to the private original.

Implement reliable failure handling. If the copy or database operation fails, do not leave a falsely published resource or broken public link.

Use retryable operations, idempotency and a documented reconciliation process.

## 5.6 Administrator uploads

Administrator uploads must also use R2.

They can bypass student moderation, but not file validation.

Use a safe upload and publication workflow. Do not allow an administrator's browser to receive permanent R2 secret credentials.

## 5.7 Public file delivery

Use a configured R2 custom domain.

Published files should have public URLs.

The browser can access published PDFs without authentication.

Do not expose the private bucket.

Configure CORS for the actual website origins.

CORS is not authorization.

# 6. FILE VALIDATION AND SECURITY

Initial file requirements:

- PDF only.
- Maximum 25 MB.
- Validate actual PDF content and signature.
- Validate MIME type.
- Validate size on the backend.
- Use unique generated object keys.
- Prevent file overwrite.
- Prevent path manipulation.
- Handle incomplete uploads.
- Handle abandoned uploads.
- Implement safe replacement and deletion.

Never trust the filename or browser-provided MIME type alone.

R2 credentials must remain server-side.

Never expose:

- R2 access key.
- R2 secret access key.
- Supabase service-role key.
- Other privileged credentials.

Use short-lived presigned URLs for private uploads and private previews.

# 7. ACADEMIC STRUCTURE

The platform must support:

University → Faculty → Program → Academic Period → Subject → Chapter → Resources.

Examples of programs:

- BBS
- BCA
- BICTE
- BBA
- BHM
- Other programs.

These are initial examples, not a fixed list.

The owner must be able to add new universities and programs without modifying application source code.

Rules:

- Programs belong to universities.
- Faculty association can be optional.
- Academic periods belong to programs.
- Programs may use annual or semester structures.
- Subjects belong to the relevant program and academic period.
- Chapters belong to subjects.
- University association can be optional where necessary.
- Not every university follows the same curriculum.

# 8. RESOURCE CATEGORIES

Initial categories:

1. Study Notes
2. Previous Year Questions
3. Model Questions
4. Assignments
5. Practical Materials
6. Reference Materials

Categories must be manageable through the admin portal.

## Resource metadata

Each resource supports:

- Title
- Description
- University
- Faculty
- Program
- Academic period
- Subject
- Optional chapter
- Category
- Source type
- Publication status
- Uploader
- Publisher
- Publication date
- File metadata

Examination resources additionally support:

- Examination year
- Examination type

Examination types include configurable options such as Regular, Back, Model and Supplementary.

# 9. RESOURCE LIFECYCLE

Administrator content:

Draft → Published → Unpublished / Archived → Deleted.

Student submissions:

Pending → Approved / Rejected / Changes Requested.

Only approved resources can become public.

Maintain review history, reviewer identity, timestamps and reasons.

# 10. PUBLIC WEBSITE

Create these pages:

1. Homepage
2. University directory
3. University details
4. Faculty directory
5. Faculty details
6. Program directory
7. Program details
8. Academic year/semester pages
9. Subject directory
10. Subject details
11. Study notes library
12. Previous questions library
13. Model questions library
14. Resource search results
15. Resource details
16. PDF viewer
17. About FreeNotesforU
18. About Founder
19. Contact
20. Login
21. Registration
22. Forgot password
23. Privacy policy
24. Terms of use

Public visitors can browse, search, preview and download approved resources without registration.

# 11. STUDENT PORTAL

Pages:

1. Student dashboard
2. Upload Resource
3. My Submissions
4. Submission Details
5. My Bookmarks
6. My Reports
7. Notifications
8. My Profile
9. Account Settings

Student dashboard statistics must be based on real database data.

# 12. ADMIN PORTAL

Pages:

1. Admin Dashboard
2. Resource Management
3. Add Resource
4. Edit Resource
5. Resource Details
6. Student Submissions
7. Moderation Review
8. University Management
9. Faculty Management
10. Program Management
11. Academic Period Management
12. Subject Management
13. Chapter Management
14. Examination Type Management
15. User Management
16. Moderator Management
17. Reports Management
18. Storage Management
19. Website Settings
20. Moderation Logs
21. Audit Logs

Dashboard metrics must be real, not hardcoded.

# 13. DATABASE TABLES

Proposed tables:

Identity:

- profiles
- user_roles

Academic structure:

- universities
- faculties
- programs
- academic_periods
- subjects
- chapters

Resources:

- resource_categories
- resources
- resource_files
- examination_types

Submissions:

- submissions
- moderation_logs

Other:

- bookmarks
- reports
- notifications
- audit_logs
- downloads

Use UUIDs, foreign keys, constraints, indexes, timestamps and appropriate uniqueness rules.

Refine the schema before applying migrations.

Keep database relationships consistent.

Archive referenced academic records rather than deleting records that would break published resources.

# 14. DATABASE AND BACKEND SECURITY

- Enable RLS on all user-accessible tables.
- Do not expose service-role credentials.
- Protect role assignment through backend authorization.
- Students can only read and manage their own eligible submissions.
- Students cannot publish resources.
- Students cannot access other students' pending files.
- Moderators can only perform explicitly granted actions.
- Owners have protected super-administrator privileges.
- Pending R2 objects must remain private.
- Only approved files can be delivered publicly.
- Audit privileged actions.
- Validate uploads on the backend.
- Protect privileged Edge Functions.
- Implement appropriate rate limits.
- Test every role separately.

# 15. SEARCH AND DISCOVERY

Support searching and filtering by:

- Title
- University
- Faculty
- Program
- Academic year or semester
- Subject
- Chapter
- Category
- Examination year
- Examination type

Support sorting by newest and popularity/download activity where available.

Only published resources can appear in public results.

# 16. RESOURCE DETAILS AND PDF VIEWER

Display:

- Resource title
- Description
- Academic information
- Category
- Examination details where applicable
- Publication date
- PDF preview
- Download action
- Related resources
- Report resource option

PDF preview and downloads must use the public URL of an approved resource.

# 17. ABOUT AND FOUNDER

About FreeNotesforU:

- Mission
- Purpose
- Why it was created
- Accessible learning
- Future vision

About Founder:

- Founder name
- Photograph
- Introduction
- Education
- Skills and interests
- GitHub
- LinkedIn
- Facebook
- Instagram
- Contact email

Use placeholders until the owner provides real details. Never invent founder information or social links.

# 18. VISUAL DESIGN

Original premium educational SaaS identity.

Colors:

- Primary purple: #4315D7
- Dark navy: #080B3F
- Accent purple: #6D28D9
- Background: #F3F1FD
- White: #FFFFFF
- Body text: #475569

Typography:

- Sora headings
- Inter body text

Requirements:

- Responsive desktop, tablet and mobile layouts.
- Light theme by default.
- Optional dark theme.
- Reusable components.
- Consistent spacing.
- Clear navigation.
- Accessible contrast.
- Subtle gradients and animations.
- Professional dashboards.
- Good loading, empty, success and error states.

# 19. PHASE 2 FEATURES

Do not build these in the initial release:

- Subject-wise quizzes.
- MCQ practice.
- Instant feedback.
- Score tracking.
- Flashcards.
- Study planner.
- Daily goals.
- AI study assistant.
- AI notes summarizer.
- AI quiz generator.
- Community discussion.
- Announcements.

Keep the architecture extensible.

AI functionality must use a real authorized AI service, not fake hardcoded responses.

# 20. INITIAL LAUNCH ACCEPTANCE CRITERIA

The first public release is complete when:

- Visitors can browse and download published PDFs.
- Students can register and verify their email.
- Students can upload PDF resources.
- Student submissions remain private until approval.
- Administrators can upload and manage PDFs.
- Moderators can review submissions.
- Approved PDFs receive working public links.
- Academic structures are dynamically manageable.
- Search and filters work with real data.
- Database security is enforced.
- R2 storage is correctly configured.
- The website works on mobile, tablet and desktop.
- The owner controls the repository, Supabase project, R2 account, hosting and domain.
- Critical workflows have been tested.

The platform must be a real, secure, maintainable full-stack application.
