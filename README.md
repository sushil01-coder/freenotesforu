# FreeNotesforU

**One Platform. Every Faculty. Unlimited Learning.**

A free educational resource-sharing platform for students across Nepal: study notes, previous-year questions and model questions, organized by university, faculty, program, semester, subject and chapter.

Read these first (they are the source of truth for the project):

- [`CLAUDE.md`](CLAUDE.md): working rules for the developer / AI assistant
- [`docs/PROJECT_SPEC.md`](docs/PROJECT_SPEC.md): product requirements and architecture
- [`docs/PHASE_PROMPTS.md`](docs/PHASE_PROMPTS.md): the nine implementation phases

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Project foundation and design system | **Done and approved** |
| 2 | Public website and resource browsing (with sample data) | **Done and approved** |
| 3 | Supabase backend and authentication | **Done, awaiting owner approval** (needs your Supabase project: see [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md)) |
| 4 to 9 | Admin, student portal, moderation, search, deployment, learning tools | Not started |

Phase 3 added the database design (`supabase/migrations/`) and real sign-in (register, email verification, login, logout, password reset, profile). It works only after you connect your own Supabase project ([`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md)). Until then the sign-in pages say so honestly and `/student` and `/admin` stay closed. The public pages still show clearly labelled **sample data** (see "Sample data" below). Uploads, moderation and the admin tools come in later phases.

## Run it

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # development server at http://localhost:5173
npm test           # unit tests and the database permission suite (Node's built-in test runner)
npm run test:db    # only the database permission suite (runs the real migrations in an in-memory PostgreSQL)
npm run lint       # code checks
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

While `npm run dev` is running, **http://localhost:5173/dev/components** shows every shared component. That page is removed from production builds.

## Technology

React 19 · Vite · React Router · Tailwind CSS 4 · Lucide icons · Sora and Inter fonts (bundled, not loaded from Google).

Backend: Supabase (PostgreSQL, Auth, Row Level Security). Planned for later phases: Supabase Edge Functions and Cloudflare R2 for PDFs.

## Environment variables

Only two, both public by design (see [`.env.example`](.env.example)): `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Put them in `.env.local` (ignored by Git). Never put a secret or service-role key in a `VITE_` variable; the app refuses to start with one. Server-side secrets (service role, Cloudflare R2) are documented in `docs/SUPABASE_SETUP.md` and live only in Supabase Edge Function secrets.

## Folder structure

```
src/
  components/
    common/       Button, Card, Badge, Modal, Table, Pagination, Skeleton, EmptyState, ErrorState, Breadcrumbs ...
    forms/        TextInput, TextArea, SelectInput, PasswordInput, Checkbox, SearchBar, FilterBar
    cards/        ResourceCard, UniversityCard, SubjectCard, EntityCard
    navigation/   Navbar, Footer, DashboardShell (sidebar for student/admin), ScrollToTop, ScrollProgress
  layouts/        PublicLayout, AuthLayout, StudentLayout, AdminLayout
  pages/
    public/ auth/      real pages (Phase 2)
    student/ admin/    placeholders until later phases
    dev/                            developer-only component gallery
  routes/         AppRoutes.jsx: every URL in the app, in one file
  config/         site.js, navigation.js, libraries.js, founder.js, legal.js
  context/        ToastProvider (feedback messages)
  hooks/          useAsync (loading/error/data for a request), usePageTitle, useToast, useReveal, ...
  utils/          text search, pagination, formatting, validation, breadcrumbs (all unit-tested)
  styles/         index.css: design tokens, animations, base styles
  services/catalog/   THE ONLY place pages get academic data and resources from
  data/sample/        sample data used until the database exists (Phase 3 removes it)
  features/
    academic/     directory and detail page building blocks
    resources/    resource browser: URL-driven filters, results, PDF preview
    auth/ legal/  form helpers and the legal page layout
docs/             specification and phase prompts
```

## Design system

All visual decisions live in **one place**: the `@theme` block at the top of `src/styles/index.css`.

| Token | Value |
| --- | --- |
| Primary purple | `#4315D7` (`bg-primary`, `text-primary`) |
| Dark navy | `#080B3F` (`text-navy`, `bg-navy`) |
| Accent purple | `#6D28D9` (`bg-accent`) |
| Page background | `#F3F1FD` (`bg-surface`) |
| Body text | `#475569` (`text-body`) |
| Headings / body font | Sora / Inter (`font-display` / `font-sans`) |

Change a value there and the whole site updates. The status colors (success, warning, danger, info) are deliberately dark so text on them meets WCAG AA contrast (4.5:1).

**Motion:** entrance animations, scroll reveals, floating shapes and hover lifts are done with CSS only (no animation library). Everything stops for visitors who turn on "reduce motion" in their system settings.

### Component rules worth knowing

- Change how a `Button` or `Badge` looks with its `variant`, `tone` and `size` props. Use `className` only for spacing (`mt-4`, `w-full`). Passing display or size classes such as `hidden` or `h-12` can silently lose to the component's own classes. To hide something on some screen sizes, wrap it in a `<div className="hidden sm:block">`.
- Cards and lists only display the data they receive. They never invent counts, dates or names.
- Never put real-looking sample data in a page. The gallery's samples are all labelled "Sample".

## Sample data (Phase 2)

The backend does not exist yet, so the site reads from `src/data/sample/`: 4 invented universities, programs, subjects and 96 invented resources. **Every record is flagged `isSample`, every name starts with "Sample", every resource points at one harmless sample PDF (`public/samples/sample-document.pdf`),** and the whole site shows a banner plus a "Sample" badge on cards. Nothing there is real, and nothing in the app logic is hardcoded to those names.

Some sample resources are deliberately `pending`, `draft` or `archived`, so tests can prove that **only published resources ever reach the public site**.

### When the pages switch to the database

Pages never import sample data. They import functions from `src/services/catalog` (`searchResources`, `getResource`, `getProgram`, ...). **The catalog was deliberately not switched in Phase 3:** the new database starts empty, and until the admin tools of Phase 4 exist there is no way to add real universities or resources, so switching now would just show an empty site. When that happens, a Supabase provider with the same function names and return shapes replaces the sample provider in `src/services/catalog/index.js`, `IS_SAMPLE_DATA` becomes `false` (the banner disappears), and `src/data/sample/` is deleted. No page needs to change. The database already enforces that the public can read `published` resources only.

### Filters live in the URL

Search text, filters, sort and page are query parameters (`/notes?university=...&program=...&page=2`), so any result page can be shared and the Back button works. Choosing a filter clears the ones below it (university, faculty, program, semester, subject, chapter). The logic is in `src/features/resources/filterState.js` and is unit-tested.

## Adding a page

1. Create `src/pages/<area>/MyPage.jsx`.
2. Add a `lazy(() => import(...))` line and a `<Route>` in `src/routes/AppRoutes.jsx`.
3. If it belongs in a menu, add it to `src/config/navigation.js`.

## Draft content that needs the owner's approval

- **Founder page text** (`src/config/founder.js`): drafted only from facts the owner gave. A visible "draft" notice shows while `DRAFT_FOUNDER_TEXT` is `true`.
- **Privacy Policy and Terms of Use** (`src/config/legal.js`): draft text with `[bracketed]` placeholders and a visible draft notice. They have not been reviewed by a lawyer.
- LinkedIn and Facebook links are not shown because none were supplied.

## Security notes (Phase 3)

- Roles (`student`, `moderator`, `owner`) live in the database table `user_roles`. Nobody can write to it from the browser: there is no permission to. Role changes go only through owner-checked database functions, and are audit-logged. A signup can never choose its own role (tested).
- Row Level Security is on for all 19 tables. Visitors read published resources only; students see only their own submissions, bookmarks, reports and notifications; moderators get only the permissions they were granted; audit logs are owner-only.
- No record can be deleted from the browser. Items are archived, and foreign keys restrict deletion, so related records never break.
- `RequireAuth` and `RequireStaff` in `src/features/auth/RouteGuards.jsx` only decide what the interface shows. They fail closed (loading, errors, missing configuration and suspended accounts all keep protected pages closed), but real protection is the database.
- Login redirects accept only paths inside this site. Register and password-reset forms never reveal whether an email already has an account. Error messages never show technical text.
- The website needs only the public project URL and publishable key. The app refuses a secret or service-role key in browser settings.
- The contact form still only opens the visitor's own email app (`mailto:`).
- External links use `rel="noopener noreferrer"`.

### Tests

- `npm test`: unit tests plus `supabase/tests/permissions.test.js` (71 database checks as a visitor, two students, an unverified account, moderators and the owner, including privilege-escalation attempts).
- The permission suite was also checked by deliberately weakening the security in a scratch copy: all five weakenings were caught.
- Sign-in screens were tested in a real browser against a **mocked** Supabase. Real Supabase Auth (email delivery, tokens, rate limits) can only be verified after you connect your project.
