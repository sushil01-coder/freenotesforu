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
| 2 | Public website and resource browsing (with sample data) | **Done, awaiting owner approval** |
| 3 | Supabase backend and authentication | Not started |
| 4 to 9 | Admin, student portal, moderation, search, deployment, learning tools | Not started |

Phase 2 has **no backend**. The public website is complete, but everything it shows comes from clearly labelled **sample data** (see "Sample data" below). Sign-in forms only validate input; they do not create accounts. The student and admin areas are still placeholders.

## Run it

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # development server at http://localhost:5173
npm test           # unit tests (Node's built-in test runner)
npm run lint       # code checks
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

While `npm run dev` is running, **http://localhost:5173/dev/components** shows every shared component. That page is removed from production builds.

## Technology

React 19 · Vite · React Router · Tailwind CSS 4 · Lucide icons · Sora and Inter fonts (bundled, not loaded from Google).

Planned for later phases: Supabase (PostgreSQL, Auth, Edge Functions) and Cloudflare R2 for PDFs.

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

### How Phase 3 swaps in the database

Pages never import sample data. They import functions from `src/services/catalog` (`searchResources`, `getResource`, `getProgram`, ...). In Phase 3 a Supabase provider with the same function names and return shapes replaces the sample provider in `src/services/catalog/index.js`, `IS_SAMPLE_DATA` becomes `false` (the banner disappears), and `src/data/sample/` is deleted. No page needs to change. The Supabase provider must enforce the same rule in the database with Row Level Security: the public can read `published` resources only.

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

## Security notes (Phase 2)

- The contact form opens the visitor's own email app (`mailto:`). Nothing is sent to or stored on any server.
- Login, register and password-reset forms validate input in the browser and say plainly that accounts are not available yet. No passwords are sent or stored anywhere.
- The browser-side catalog only returns published resources. Real protection will come from the database (RLS) in Phase 3.
- External links use `rel="noopener noreferrer"`.
- `/student` and `/admin` are **not protected yet**. Sign-in and roles arrive in Phase 3. They show an on-screen notice saying so, and contain no data.
- Real authorization will be enforced by the database (Row Level Security) and Edge Functions, never by hiding links in the frontend.
- There are no secrets, API keys or environment variables yet. Environment variables will be documented here when Supabase is added.
