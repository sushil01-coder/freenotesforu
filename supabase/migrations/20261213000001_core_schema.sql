-- =============================================================================
-- FreeNotesforU, Phase 3, migration 1 of 4: core schema
--
-- Creates all 19 tables with UUID keys, foreign keys, constraints, indexes and timestamps.
-- Security (RLS, grants, functions) comes in migrations 2 and 3, so read all four together.
--
-- Design rules used throughout:
--   * Nothing is deleted when other records depend on it. Foreign keys use ON DELETE RESTRICT, and
--     academic records are ARCHIVED (status = 'archived') instead. A published resource can never lose
--     its university, program or subject.
--   * Composite foreign keys keep the hierarchy consistent: a subject's period must belong to the
--     subject's program, a program's faculty must belong to the program's university, a chapter must
--     belong to the resource's subject.
--   * Text columns that come from users have length limits.
--   * Status columns use CHECK constraints (not enum types) so they are easy to extend with a migration.
--
-- This migration is SAFE to run on an empty project. It creates objects only; it deletes nothing.
-- =============================================================================

create schema if not exists private;

-- Keeps updated_at honest. Used by every table that has the column.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Academic structure: University -> Faculty -> Program -> Period -> Subject -> Chapter
-- -----------------------------------------------------------------------------

create table public.universities (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name        text not null check (char_length(btrim(name)) between 1 and 200),
  short_name  text check (short_name is null or char_length(short_name) between 1 and 20),
  location    text check (location is null or char_length(location) <= 120),
  description text check (description is null or char_length(description) <= 2000),
  status      text not null default 'active' check (status in ('active', 'archived')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index universities_name_key on public.universities (lower(name));

create table public.faculties (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities (id) on delete restrict,
  slug          text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name          text not null check (char_length(btrim(name)) between 1 and 200),
  status        text not null default 'active' check (status in ('active', 'archived')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (university_id, slug),
  unique (id, university_id)  -- target of the composite foreign key from programs
);
create unique index faculties_name_key on public.faculties (university_id, lower(name));

create table public.programs (
  id            uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities (id) on delete restrict,
  faculty_id    uuid,  -- optional: not every program belongs to a faculty
  slug          text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name          text not null check (char_length(btrim(name)) between 1 and 200),
  short_name    text check (short_name is null or char_length(short_name) between 1 and 20),
  structure     text not null default 'semester' check (structure in ('semester', 'year')),
  period_count  smallint not null default 8 check (period_count between 1 and 12),
  status        text not null default 'active' check (status in ('active', 'archived')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (university_id, slug),
  unique (id, university_id),
  -- When a faculty is set it must belong to the same university (skipped when faculty_id is null).
  foreign key (faculty_id, university_id) references public.faculties (id, university_id) on delete restrict
);
create unique index programs_name_key on public.programs (university_id, lower(name));
create index programs_faculty_idx on public.programs (faculty_id) where faculty_id is not null;

create table public.academic_periods (
  id         uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete restrict,
  number     smallint not null check (number between 1 and 20),
  name       text not null check (char_length(btrim(name)) between 1 and 60),  -- "Semester 1", "Year 2"
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (program_id, number),
  unique (id, program_id)
);

create table public.subjects (
  id         uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete restrict,
  period_id  uuid not null,
  code       text not null check (char_length(btrim(code)) between 1 and 30),
  name       text not null check (char_length(btrim(name)) between 1 and 200),
  status     text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (program_id, code),
  -- The period must belong to the same program as the subject.
  foreign key (period_id, program_id) references public.academic_periods (id, program_id) on delete restrict
);
create index subjects_period_idx on public.subjects (period_id);

create table public.chapters (
  id         uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete restrict,
  number     smallint not null check (number between 1 and 200),
  title      text not null check (char_length(btrim(title)) between 1 and 200),
  status     text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, number),
  unique (id, subject_id)
);

-- -----------------------------------------------------------------------------
-- Reference data managed by the owner (no code change needed to add more)
-- -----------------------------------------------------------------------------

create table public.resource_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name        text not null unique check (char_length(btrim(name)) between 1 and 80),
  description text check (description is null or char_length(description) <= 500),
  is_exam     boolean not null default false,  -- exam categories also carry an exam year and type
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.examination_types (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name       text not null unique check (char_length(btrim(name)) between 1 and 60),
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Identity: profiles and roles
-- -----------------------------------------------------------------------------

-- One profile per Supabase Auth user. The e-mail address stays in auth.users and is deliberately not copied.
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text not null check (char_length(btrim(display_name)) between 1 and 80),
  university_id uuid,
  program_id    uuid,
  status        text not null default 'active' check (status in ('active', 'suspended')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (program_id is null or university_id is not null),
  foreign key (university_id) references public.universities (id) on delete set null (university_id),
  foreign key (program_id, university_id) references public.programs (id, university_id)
    on delete set null (program_id)
);

-- Exactly one row per user. Students are the default. Only the owner (through set_user_role) changes it.
create table public.user_roles (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  role        text not null default 'student' check (role in ('student', 'moderator', 'owner')),
  permissions text[] not null default '{}',
  granted_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- Only moderators carry configurable permissions, and only from this fixed list.
  check (role = 'moderator' or permissions = '{}'),
  check (permissions <@ array[
    'review_submissions', 'preview_pending', 'approve_resources', 'reject_submissions',
    'request_changes', 'review_reports', 'unpublish_resources'
  ]::text[])
);
create index user_roles_role_idx on public.user_roles (role) where role <> 'student';

-- -----------------------------------------------------------------------------
-- Resources and their files
-- -----------------------------------------------------------------------------

-- A resource is the public, browsable record. Student uploads live in `submissions` until approved.
create table public.resources (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null check (char_length(btrim(title)) between 1 and 200),
  description         text check (description is null or char_length(description) <= 2000),
  category_id         uuid not null references public.resource_categories (id) on delete restrict,
  subject_id          uuid not null references public.subjects (id) on delete restrict,
  chapter_id          uuid,
  exam_year           smallint check (exam_year is null or exam_year between 1950 and 2100),
  examination_type_id uuid references public.examination_types (id) on delete restrict,
  source_type         text not null default 'admin_upload' check (source_type in ('admin_upload', 'student_submission')),
  -- Administrator lifecycle: draft -> published -> unpublished / archived.
  status              text not null default 'draft' check (status in ('draft', 'published', 'unpublished', 'archived')),
  uploaded_by         uuid references public.profiles (id) on delete set null,
  published_by        uuid references public.profiles (id) on delete set null,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- A published resource always has a publication date.
  check (status <> 'published' or published_at is not null),
  -- The chapter must belong to the same subject.
  foreign key (chapter_id, subject_id) references public.chapters (id, subject_id) on delete restrict
);
create index resources_public_idx on public.resources (published_at desc) where status = 'published';
create index resources_subject_idx on public.resources (subject_id);
create index resources_category_idx on public.resources (category_id);
create index resources_exam_idx on public.resources (exam_year) where exam_year is not null;

-- Student uploads waiting for review. Approval (a later phase) creates a resource.
create table public.submissions (
  id                  uuid primary key default gen_random_uuid(),
  submitter_id        uuid not null references public.profiles (id) on delete cascade,
  title               text not null check (char_length(btrim(title)) between 1 and 200),
  description         text check (description is null or char_length(description) <= 2000),
  category_id         uuid not null references public.resource_categories (id) on delete restrict,
  subject_id          uuid not null references public.subjects (id) on delete restrict,
  chapter_id          uuid,
  exam_year           smallint check (exam_year is null or exam_year between 1950 and 2100),
  examination_type_id uuid references public.examination_types (id) on delete restrict,
  status              text not null default 'pending'
                      check (status in ('pending', 'approved', 'rejected', 'changes_requested', 'withdrawn')),
  reviewed_by         uuid references public.profiles (id) on delete set null,
  reviewed_at         timestamptz,
  review_note         text check (review_note is null or char_length(review_note) <= 1000),
  resource_id         uuid unique references public.resources (id) on delete restrict,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- A rejection or a change request must always carry a reason for the student.
  check (status not in ('rejected', 'changes_requested') or char_length(btrim(coalesce(review_note, ''))) > 0),
  foreign key (chapter_id, subject_id) references public.chapters (id, subject_id) on delete restrict
);
create index submissions_submitter_idx on public.submissions (submitter_id, created_at desc);
create index submissions_status_idx on public.submissions (status, created_at);

-- Metadata for the PDF itself. The object key is the canonical identifier, never a URL.
-- A file belongs either to a resource or to a submission (exactly one).
create table public.resource_files (
  id                uuid primary key default gen_random_uuid(),
  resource_id       uuid references public.resources (id) on delete restrict,
  submission_id     uuid references public.submissions (id) on delete cascade,
  bucket            text not null check (bucket in ('freenotes-pending', 'freenotes-published')),
  storage_key       text not null unique
                    check (storage_key ~ '^[A-Za-z0-9/_.-]+$' and storage_key !~ '\.\.' and storage_key !~ '^/'
                           and char_length(storage_key) <= 300),
  original_filename text not null check (char_length(original_filename) between 1 and 255),
  mime_type         text not null check (mime_type = 'application/pdf'),
  size_bytes        bigint not null check (size_bytes > 0 and size_bytes <= 26214400),  -- 25 MB
  sha256            text check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$'),
  page_count        integer check (page_count is null or page_count > 0),
  validated_at      timestamptz,  -- set by the server once the PDF signature and content were checked
  is_current        boolean not null default true,
  uploaded_by       uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  check (num_nonnulls(resource_id, submission_id) = 1)
);
create unique index resource_files_current_resource_idx on public.resource_files (resource_id)
  where is_current and resource_id is not null;
create unique index resource_files_current_submission_idx on public.resource_files (submission_id)
  where is_current and submission_id is not null;

-- -----------------------------------------------------------------------------
-- Moderation, engagement and logging
-- -----------------------------------------------------------------------------

-- Append-only history of moderation decisions (no UPDATE or DELETE is ever granted).
create table public.moderation_logs (
  id            uuid primary key default gen_random_uuid(),
  actor_id      uuid references public.profiles (id) on delete set null,
  action        text not null check (action in (
                  'approve', 'reject', 'request_changes', 'unpublish', 'republish',
                  'report_resolved', 'report_dismissed')),
  submission_id uuid references public.submissions (id) on delete set null,
  resource_id   uuid references public.resources (id) on delete set null,
  report_id     uuid,  -- foreign key added below, after reports exists
  note          text check (note is null or char_length(note) <= 1000),
  created_at    timestamptz not null default now()
);
create index moderation_logs_submission_idx on public.moderation_logs (submission_id, created_at);
create index moderation_logs_resource_idx on public.moderation_logs (resource_id, created_at);

create table public.bookmarks (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, resource_id)
);
create index bookmarks_resource_idx on public.bookmarks (resource_id);

create table public.reports (
  id              uuid primary key default gen_random_uuid(),
  reporter_id     uuid not null references public.profiles (id) on delete cascade,
  resource_id     uuid not null references public.resources (id) on delete cascade,
  reason          text not null check (reason in
                    ('wrong_content', 'copyright', 'inappropriate', 'broken_file', 'spam', 'other')),
  details         text check (details is null or char_length(details) <= 1000),
  status          text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  resolved_by     uuid references public.profiles (id) on delete set null,
  resolved_at     timestamptz,
  resolution_note text check (resolution_note is null or char_length(resolution_note) <= 1000),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
-- One open report per person per resource (stops repeat-reporting spam).
create unique index reports_one_open_idx on public.reports (reporter_id, resource_id)
  where status in ('open', 'reviewing');
create index reports_status_idx on public.reports (status, created_at);

alter table public.moderation_logs
  add constraint moderation_logs_report_fk foreign key (report_id) references public.reports (id) on delete set null;

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       text not null check (type in ('submission_update', 'report_update', 'role_change', 'system')),
  title      text not null check (char_length(title) between 1 and 120),
  body       text check (body is null or char_length(body) <= 500),
  link       text check (link is null or char_length(link) <= 300),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, is_read, created_at desc);

-- Append-only record of privileged actions.
create table public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,  -- null = done by the system / SQL editor
  action      text not null check (char_length(action) between 1 and 60),
  entity_type text not null check (char_length(entity_type) between 1 and 60),
  entity_id   uuid,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index audit_logs_actor_idx on public.audit_logs (actor_id) where actor_id is not null;

-- One row per download of a published file. No IP address or other personal data is stored.
create table public.downloads (
  id          uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources (id) on delete cascade,
  user_id     uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index downloads_resource_idx on public.downloads (resource_id, created_at);

-- -----------------------------------------------------------------------------
-- updated_at triggers
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'universities', 'faculties', 'programs', 'academic_periods', 'subjects', 'chapters',
    'resource_categories', 'examination_types', 'profiles', 'user_roles', 'resources', 'submissions', 'reports'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function private.set_updated_at()', t);
  end loop;
end $$;
