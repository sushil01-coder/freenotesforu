# Supabase setup (Phase 3)

This guide connects FreeNotesforU to **your own** Supabase project. Nothing in the repository contains your project's address or keys, and nobody else can do these steps for you: the project and its data belong to you.

Until you finish it, the website still works for visitors (with sample data), and every sign-in page says honestly that accounts are not connected.

## 1. Create the project

1. Go to <https://supabase.com/dashboard> and create a new project. Pick the region closest to your students, and save the database password in a password manager.
2. Open **Project Settings > API Keys** and copy two things: the **Project URL** and the **publishable key**. Ignore the secret / service_role key for now: it never goes into the website.

## 2. Apply the migrations

The database is defined by four files in `supabase/migrations/`. Apply them **in this order**:

| File | What it does |
| --- | --- |
| `20261213000001_core_schema.sql` | The 19 tables, constraints, foreign keys and indexes |
| `20261213000002_security_functions_and_triggers.sql` | Role helper functions, signup trigger, audit logging, rate limits, and the privileged operations |
| `20261213000003_row_level_security.sql` | Row Level Security on every table, plus the exact permissions for each kind of user |
| `20261213000004_seed_reference_data.sql` | The 6 resource categories and 4 examination types (no universities or resources) |

**Option A: the SQL editor (simplest).** In the dashboard open **SQL Editor > New query**, paste each file in order, and press **Run**. Each should end with "Success". If one fails, stop and send me the error: do not run the next one.

**Option B: the Supabase CLI.** Install the CLI, then in the project folder run `supabase login`, `supabase link --project-ref <your-project-ref>` and `supabase db push`.

The migrations only create new things. They do not delete or change existing data. They are safe on a brand-new project; on a project that already has tables with the same names they will fail rather than overwrite anything.

## 3. Authentication settings

In the dashboard open **Authentication**:

1. **Sign In / Providers > Email**: turn on **Confirm email**. Keep password sign-in enabled. Set the minimum password length to **8** (the website also requires 8).
2. **URL Configuration**:
   - **Site URL**: your real website address once deployed (for local testing, `http://localhost:5173`).
   - **Redirect URLs**: add `http://localhost:5173/login`, `http://localhost:5173/reset-password` and the same two paths on your real domain. Emailed links to any other address are refused.
3. **Emails**: the built-in sender is only for testing and is strictly limited (a few emails per hour, and only to your own team's addresses). Before real students sign up, set up **custom SMTP** (Authentication > Emails > SMTP Settings) with a provider such as Resend, Brevo or Mailgun.
4. **Rate limits** (Authentication > Rate Limits): keep the defaults. They slow down password guessing and email flooding.

## 4. Connect the website

```bash
cp .env.example .env.local
```

Open `.env.local` and paste the Project URL and publishable key. Then `npm run dev`. The Log in and Sign up pages now talk to your project.

The two values are public by design. If you ever paste a secret key by mistake, the app detects it, refuses to use it, and shows a warning instead. If that happens, rotate the key in the dashboard.

## 5. Make yourself the first owner

Nobody can promote themselves from the website (that is deliberate, and tested). The first owner is created once, by you, in the SQL editor:

1. Register on the website with your own email and verify it.
2. In **SQL Editor**, run (with your email):

```sql
update public.user_roles
set role = 'owner'
where user_id = (select id from auth.users where email = 'sushilbaniya001@gmail.com');
```

3. Log out and log in again. The account menu now shows an **Admin area** link.

After that, further moderators and owners are appointed from inside the platform by an owner (`set_user_role`). The admin screen for it is built in a later phase.

## 6. What stays on the server (secrets)

| Secret | Used by | Where it lives |
| --- | --- | --- |
| Supabase **service-role / secret key** | Edge Functions only (Phase 4 onward) | Supabase Edge Function secrets, never in `.env.local`, never in GitHub |
| Cloudflare **R2 access key id and secret** | Edge Functions that sign upload URLs (Phase 4) | Supabase Edge Function secrets |
| R2 account id, bucket names (`freenotes-pending`, `freenotes-published`) | Edge Functions | Supabase Edge Function secrets |

Phase 3 has no Edge Functions yet, so you do **not** need to create any of these now. They are listed so you know where they will go later: `supabase secrets set NAME=value` or **Edge Functions > Secrets** in the dashboard.

## 7. Verify it works

1. Register a test account, open the email, click the link, and log in.
2. Open **My profile**, change your name and save. Refresh the page: the name stays.
3. In an ordinary (private) window, open `/student`: you should be sent to the login page.
4. Log in as a student and open `/admin`: you should see "You do not have access".
5. In the SQL editor run `select count(*) from public.audit_logs;` to see administrative changes being logged.

## Local checks that need no Supabase project

```bash
npm test          # unit tests + the database permission suite
npm run test:db   # only the database permission suite
```

The permission suite runs the real migrations in an in-memory PostgreSQL (PGlite) and tries to break the rules as a visitor, two different students, an unverified account, a limited moderator, a full moderator and the owner. It cannot test Supabase Auth itself (email delivery, tokens, rate limits). That part is only verified once your project is connected.

## Known limits in this phase

- Approving a submission is not implemented yet: it must create the public resource and move the PDF between R2 buckets as one step, so it arrives with file storage in Phase 4.
- Unpublishing a resource hides it from the public immediately, but the file in the public bucket is only removed once R2 is connected (Phase 4).
- Download counting cannot rate-limit anonymous visitors.
- Choosing a university and program on the profile page waits until real academic data exists.
- The public pages still read the labelled sample data. They switch to the database when the admin tools in Phase 4 let you add real content.
