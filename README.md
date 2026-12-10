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
| 1 | Project foundation and design system | **Done, awaiting owner approval** |
| 2 | Public website and resource browsing | Not started |
| 3 | Supabase backend and authentication | Not started |
| 4 to 9 | Admin, student portal, moderation, search, deployment, learning tools | Not started |

Phase 1 contains **no backend and no real data**. Every page apart from the homepage design preview is a labelled placeholder.

## Run it

You need Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # development server at http://localhost:5173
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
    forms/        TextInput, TextArea, SelectInput, SearchBar, FilterBar
    cards/        ResourceCard, UniversityCard, SubjectCard
    navigation/   Navbar, Footer, DashboardShell (sidebar for student/admin), ScrollToTop, ScrollProgress
  layouts/        PublicLayout, AuthLayout, StudentLayout, AdminLayout
  pages/
    public/ auth/ student/ admin/   one file per page (placeholders in Phase 1)
    dev/                            developer-only component gallery
  routes/         AppRoutes.jsx: every URL in the app, in one file
  config/         site.js, navigation.js (menu links)
  context/        ToastProvider (feedback messages)
  hooks/          useToast, useReveal, useScrolled, useScrollLock
  utils/          cn.js (joins class names)
  styles/         index.css: design tokens, animations, base styles
  features/ services/   empty for now; used from Phase 2/3 onward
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

## Adding a page

1. Create `src/pages/<area>/MyPage.jsx`.
2. Add a `lazy(() => import(...))` line and a `<Route>` in `src/routes/AppRoutes.jsx`.
3. If it belongs in a menu, add it to `src/config/navigation.js`.

## Security notes for Phase 1

- `/student` and `/admin` are **not protected yet**. Sign-in and roles arrive in Phase 3. They show an on-screen notice saying so, and contain no data.
- Real authorization will be enforced by the database (Row Level Security) and Edge Functions, never by hiding links in the frontend.
- There are no secrets, API keys or environment variables in this phase. Environment variables will be documented here when Supabase is added.
