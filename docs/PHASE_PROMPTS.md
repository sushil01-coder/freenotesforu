# FreeNotesforU — Nine Phase-Specific Claude Development Prompts

## Instructions

Read `docs/PROJECT_SPEC.md` and `CLAUDE.md` before executing any prompt.

Each prompt authorizes only one phase.

Never automatically proceed to the next phase.

---

# PHASE 1 — PROJECT FOUNDATION AND DESIGN SYSTEM

You are beginning Phase 1 of FreeNotesforU.

Your task is to inspect the existing project and establish the frontend foundation and reusable design system.

### Step 1: Inspect the project

Inspect:
- Existing project structure.
- package.json.
- Existing React components.
- Existing dashboard pages.
- Routing.
- Styling.
- Dependencies.
- Existing functionality.

Identify what can be preserved.

Do not delete or replace useful dashboard components.

Before making major changes, summarize your findings and proposed implementation.

### Step 2: Establish project architecture

Use React + Vite.

Create a clean, maintainable structure, for example:

src/
- components/
  - common/
  - navigation/
  - cards/
  - forms/
- layouts/
  - PublicLayout.jsx
  - StudentLayout.jsx
  - AdminLayout.jsx
- pages/
  - public/
  - auth/
  - student/
  - admin/
- features/
  - authentication/
  - resources/
  - submissions/
  - moderation/
  - universities/
- services/
- hooks/
- context/
- utils/
- styles/
- App.jsx
- main.jsx

You may improve this structure when justified.

### Step 3: Design system

Implement the approved visual identity:

- Primary: #4315D7
- Dark navy: #080B3F
- Accent: #6D28D9
- Background: #F3F1FD
- White: #FFFFFF
- Body: #475569

Typography:
- Sora headings.
- Inter body.

Create reusable tokens for:
- Colors.
- Typography.
- Spacing.
- Borders.
- Shadows.
- Border radii.
- Responsive breakpoints.

### Step 4: Shared components

Build reusable:
- Buttons.
- Inputs.
- Search bars.
- Cards.
- Resource cards.
- University cards.
- Subject cards.
- Tables.
- Navigation.
- Breadcrumbs.
- Modals.
- Toasts.
- Loading skeletons.
- Empty states.
- Error states.
- Pagination.
- Filters.

### Step 5: Layouts and routes

Build:
- Public layout.
- Student layout.
- Admin layout.

Create placeholder routes for the complete page list in PROJECT_SPEC.md.

Make the navigation responsive.

Do not build authentication or backend functionality yet.

### Step 6: Quality checks

Run the development server.

Run lint checks and production build.

Fix errors.

### Completion report

Explain:
- What was implemented.
- What was preserved.
- Files created.
- Files modified.
- Routes created.
- Tests performed.
- Known limitations.

Wait for my approval before Phase 2.

---

# PHASE 2 — PUBLIC WEBSITE AND RESOURCE BROWSING

Implement only Phase 2.

Read the project specification and inspect the existing Phase 1 implementation.

Build the complete public website:

- Homepage.
- University directory.
- University detail pages.
- Faculty pages.
- Program pages.
- Academic period pages.
- Subject pages.
- Study notes library.
- Previous-year questions library.
- Model questions library.
- Search results.
- Resource detail pages.
- PDF viewer interface.
- About FreeNotesforU.
- About Founder.
- Contact.
- Login and registration interfaces.
- Forgot password.
- Privacy policy.
- Terms of use.

Implement:
- Search interface.
- Filters.
- Sorting.
- Pagination.
- Resource cards.
- Related resource sections.
- Breadcrumbs.
- Responsive navigation.

Use clearly separated sample data only if the backend is not ready.

Never present sample records as real production data.

Do not hardcode universities or programs into application logic.

Do not implement backend authentication or storage in this phase.

Test navigation, responsive layouts and all public routes.

Report changes and wait for approval before Phase 3.

---

# PHASE 3 — SUPABASE BACKEND AND AUTHENTICATION

Implement only Phase 3.

Use the owner's Supabase project.

Do not create a second backend or switch to Bolt Cloud.

### Database

Design and create reviewed migrations for:

- profiles
- user_roles
- universities
- faculties
- programs
- academic_periods
- subjects
- chapters
- resource_categories
- resources
- resource_files
- examination_types
- submissions
- moderation_logs
- bookmarks
- reports
- notifications
- audit_logs
- downloads

Refine the schema before applying migrations.

Use UUIDs, constraints, foreign keys, indexes and timestamps.

### Authentication

Implement:
- Email registration.
- Email verification.
- Login.
- Logout.
- Password recovery.
- Session handling.
- Profile management.

### Permissions

Implement RLS for:
- Anonymous visitors.
- Students.
- Moderators.
- Owners.

Prevent users from assigning themselves elevated roles.

Do not rely on frontend role checks for authorization.

### Environment

Document:
- Supabase project URL.
- Publishable key.
- Required Edge Function secrets.
- Local development configuration.

Never expose the service-role key in browser code.

### Testing

Test at least:
- Anonymous visitor.
- Student.
- Another student.
- Moderator.
- Owner.

Verify database permissions.

Create migration and setup documentation.

Do not implement R2 file uploads yet.

Wait for approval before Phase 4.

---

# PHASE 4 — ADMIN RESOURCE AND ACADEMIC MANAGEMENT

Implement only Phase 4.

Build the protected admin environment.

### Dashboard

Display real database statistics:
- Total users.
- Published resources.
- Pending submissions.
- Approved submissions.
- Rejected submissions.
- Universities.
- Programs.
- Subjects.
- Storage usage.
- Recent activity.

Do not use fabricated statistics.

### Academic management

Implement CRUD operations for:
- Universities.
- Faculties.
- Programs.
- Academic periods.
- Subjects.
- Chapters.
- Resource categories.
- Examination types.

All academic structures must be dynamically manageable.

### Resource management

Implement:
- Create resource.
- Edit resource.
- Draft resource.
- Publish resource.
- Unpublish resource.
- Archive resource.
- Safe deletion.
- Resource search.
- Resource filters.
- Resource details.

### R2 integration

Prepare the Cloudflare R2 integration for administrator uploads.

Use the private pending bucket as a safe initial upload destination.

After server-side validation, administrator resources can be published through the approved workflow.

Use Supabase Edge Functions for privileged R2 operations.

Never expose R2 credentials in React.

Use unique object keys and validate actual PDF content.

Enforce the 25 MB limit.

Test admin and non-admin access.

Wait for approval before Phase 5.

---

# PHASE 5 — STUDENT PORTAL AND SUBMISSIONS

Implement only Phase 5.

Build the real student portal.

### Pages

- Student dashboard.
- Upload resource.
- My submissions.
- Submission details.
- My bookmarks.
- My reports.
- Notifications.
- My profile.
- Account settings.

### Upload workflow

Students must:
1. Sign in.
2. Select academic information.
3. Enter resource title and description.
4. Select category.
5. Select optional chapter.
6. Enter examination information if relevant.
7. Upload a PDF.

### Validation

Accept:
- PDF only.
- Maximum 25 MB.

Validate the actual PDF content and size server-side.

### R2 upload process

1. Authenticate student through Supabase.
2. Request upload authorization.
3. Verify student permission using a Supabase Edge Function.
4. Generate a unique R2 object key.
5. Generate a short-lived presigned upload URL.
6. Upload directly from browser to private `freenotes-pending`.
7. Verify object existence and file metadata.
8. Save the submission record in PostgreSQL.
9. Set status to pending.

Do not route the entire PDF through PostgreSQL.

Do not expose R2 credentials in frontend code.

### Student permissions

Students can access only their own submissions.

They cannot approve, publish or modify other users' submissions.

### Dashboard

Show real submission counts and status information.

Implement upload progress, error handling and retry behavior.

Test with two separate student accounts.

Wait for approval before Phase 6.

---

# PHASE 6 — MODERATION AND PERMISSION MANAGEMENT

Implement only Phase 6.

Build the complete moderation workflow.

### Moderation interface

Create:
- Pending queue.
- Submission detail view.
- PDF preview.
- Approve action.
- Reject action.
- Request changes action.
- Review history.

### Approval workflow

When an authorized reviewer approves a submission:

1. Verify reviewer permission server-side.
2. Verify pending submission.
3. Verify the private R2 object.
4. Copy the PDF to `freenotes-published`.
5. Verify the copied object.
6. Create or update the resource record.
7. Save the public R2 storage key.
8. Save the public delivery URL.
9. Mark submission approved.
10. Record reviewer and timestamps.
11. Notify the student.

Implement retryable, idempotent and failure-safe operations.

Never publish a broken or nonexistent object.

### Rejection

When rejecting:
- Require a reason.
- Save reviewer identity.
- Save timestamps.
- Notify the student.
- Keep the private file under the defined retention policy.

### Moderator management

Allow owner to:
- Appoint moderators.
- Revoke moderators.
- Configure permissions.
- Review moderator activity.

Moderators cannot grant themselves permissions or appoint owners.

Test all role restrictions.

Wait for approval before Phase 7.

---

# PHASE 7 — SEARCH, DOWNLOADS AND REPORTS

Implement only Phase 7.

Complete the public resource discovery system.

### Search

Support:
- Resource title.
- University.
- Faculty.
- Program.
- Academic period.
- Subject.
- Chapter.
- Category.
- Examination year.
- Examination type.

Add:
- Sorting.
- Pagination.
- Search performance improvements.
- Relevant database indexes.

### PDF viewer

Implement:
- Browser PDF preview.
- Download button.
- Resource information.
- Related resources.
- Publication information.

Approved files must use their public R2 URLs.

No authentication is required for published PDFs.

### Reports

Allow users to report inappropriate or incorrect resources.

Build the admin report queue and status management.

### Download tracking

Implement privacy-conscious download tracking.

Do not collect unnecessary personal information.

### Security testing

Verify:
- Pending PDFs cannot be downloaded publicly.
- Rejected PDFs cannot be downloaded publicly.
- Only published resources appear in public search.
- Public links work for approved resources.
- Report submissions work.

Wait for approval before Phase 8.

---

# PHASE 8 — TESTING, SECURITY AND DEPLOYMENT

Implement only Phase 8.

Perform a full production-readiness audit.

### Security

Test:
- RLS.
- Role escalation.
- Cross-user submission access.
- R2 private bucket access.
- Presigned URL expiry.
- Upload authorization.
- PDF signature validation.
- MIME validation.
- 25 MB size enforcement.
- Public/private file separation.
- Service-role secret exposure.
- R2 credential exposure.
- Privileged Edge Function authorization.

### User experience

Test:
- Desktop.
- Tablet.
- Mobile.
- Navigation.
- Forms.
- Loading states.
- Empty states.
- Error states.
- Upload progress.
- PDF previews.
- Downloads.

### Performance

Review:
- Page loading.
- Database queries.
- Resource search.
- PDF delivery.
- Large resource lists.

### Deployment

Prepare:
- Production environment variables.
- Frontend hosting.
- Supabase configuration.
- R2 custom domain.
- R2 CORS.
- Domain configuration.
- Backup and recovery documentation.

Do not deploy or modify production data without my explicit permission.

### Documentation

Create:
- Owner setup guide.
- Database guide.
- R2 storage guide.
- Deployment guide.
- Backup guide.
- Troubleshooting guide.

Wait for approval before Phase 9.

---

# PHASE 9 — PHASE 2 LEARNING TOOLS

Only begin after the core resource-sharing platform is stable.

Build:

1. Subject-wise quizzes.
2. MCQ management.
3. Quiz attempts.
4. Instant feedback.
5. Score tracking.
6. Flashcards.
7. Study planner.
8. Daily learning goals.
9. AI study assistant.
10. AI notes summarizer.
11. AI quiz generator.
12. Community discussions.
13. Announcements.

Use real database records and backend functionality.

Implement appropriate RLS.

AI functionality must use an actual authorized AI provider.

Store AI credentials only server-side.

Implement usage limits, error handling and privacy controls.

Do not use fake AI responses or fake quiz results.

Test the new functionality without breaking the original resource library.

Document all new database and backend changes.