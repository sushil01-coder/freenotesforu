-- =============================================================================
-- FreeNotesforU, Phase 3, migration 3 of 4: row-level security and grants
--
-- Two layers protect every table:
--   1. GRANTS: which database roles may touch the table or column at all (anon = visitor, authenticated = signed in).
--   2. POLICIES (RLS): which ROWS those roles may see or change.
-- Everything not explicitly allowed below is denied.
--
-- Who is who:
--   visitor    -> database role `anon`
--   student    -> role `authenticated`, user_roles.role = 'student'
--   moderator  -> role `authenticated`, user_roles.role = 'moderator' + explicit permissions
--   owner      -> role `authenticated`, user_roles.role = 'owner'
-- Roles are read from the database on every request (private.is_owner(), private.has_permission(...)). The
-- browser's idea of a role is only ever used to decide which buttons to show.
-- =============================================================================

-- Secure by default: new tables and functions created later get NO access for the API roles until a migration
-- grants it explicitly. (Supabase's default is to grant everything, which is easy to forget about.)
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

revoke all on all tables in schema public from anon, authenticated;

alter table public.universities         enable row level security;
alter table public.faculties            enable row level security;
alter table public.programs             enable row level security;
alter table public.academic_periods     enable row level security;
alter table public.subjects             enable row level security;
alter table public.chapters             enable row level security;
alter table public.resource_categories  enable row level security;
alter table public.examination_types    enable row level security;
alter table public.profiles             enable row level security;
alter table public.user_roles           enable row level security;
alter table public.resources            enable row level security;
alter table public.resource_files       enable row level security;
alter table public.submissions          enable row level security;
alter table public.moderation_logs      enable row level security;
alter table public.bookmarks            enable row level security;
alter table public.reports              enable row level security;
alter table public.notifications        enable row level security;
alter table public.audit_logs           enable row level security;
alter table public.downloads            enable row level security;

-- -----------------------------------------------------------------------------
-- Academic structure and reference data
--   Everyone may read (it is public information). Only the owner may add or change.
--   There is deliberately NO delete policy and no delete grant: records are archived, never deleted.
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'universities', 'faculties', 'programs', 'academic_periods', 'subjects', 'chapters',
    'resource_categories', 'examination_types'
  ] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update on public.%I to authenticated', t);
    execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "owner insert" on public.%I for insert to authenticated with check (private.is_owner())', t);
    execute format('create policy "owner update" on public.%I for update to authenticated
                      using (private.is_owner()) with check (private.is_owner())', t);
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- profiles: you see and edit your own; staff can see everyone's (to know who submitted what).
--   Students may change only display_name, university and program. Never status.
-- -----------------------------------------------------------------------------
grant select on public.profiles to authenticated;
grant update (display_name, university_id, program_id) on public.profiles to authenticated;

create policy "read own or staff" on public.profiles for select to authenticated
  using (id = auth.uid() or private.is_staff());
create policy "update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and private.is_active());

-- -----------------------------------------------------------------------------
-- user_roles: read-only for everybody (own row; the owner sees all). No write grant exists:
--   roles change only through public.set_user_role(), which checks the caller is the owner.
-- -----------------------------------------------------------------------------
grant select on public.user_roles to authenticated;
create policy "read own or owner" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or private.is_owner());

-- -----------------------------------------------------------------------------
-- resources: the public sees PUBLISHED ones only. The owner manages all. Moderators who handle reports or
--   unpublishing can also see non-draft resources. Students and visitors can never write.
-- -----------------------------------------------------------------------------
grant select on public.resources to anon, authenticated;
grant insert, update on public.resources to authenticated;

create policy "read published, or staff" on public.resources for select to anon, authenticated
  using (
    status = 'published'
    or private.is_owner()
    or (status <> 'draft' and (private.has_permission('review_reports') or private.has_permission('unpublish_resources')))
  );
create policy "owner insert" on public.resources for insert to authenticated with check (private.is_owner());
create policy "owner update" on public.resources for update to authenticated
  using (private.is_owner()) with check (private.is_owner());

-- -----------------------------------------------------------------------------
-- resource_files: the public sees only files of published resources that are in the PUBLISHED bucket.
--   Pending files: visible to the owner, to the student who submitted them, and to moderators with preview_pending.
-- -----------------------------------------------------------------------------
grant select on public.resource_files to anon, authenticated;
grant insert, update on public.resource_files to authenticated;

create policy "read public, own or staff" on public.resource_files for select to anon, authenticated
  using (
    (bucket = 'freenotes-published' and resource_id is not null and private.resource_is_published(resource_id))
    or private.is_owner()
    or (submission_id is not null and (private.is_own_submission(submission_id) or private.has_permission('preview_pending')))
  );
create policy "owner insert" on public.resource_files for insert to authenticated with check (private.is_owner());
create policy "owner update" on public.resource_files for update to authenticated
  using (private.is_owner()) with check (private.is_owner());

-- -----------------------------------------------------------------------------
-- submissions
--   Students: create their own (always as 'pending'), read their own, edit or withdraw while still open.
--   Reviewing happens only through public.review_submission(). Nobody can write review fields directly.
-- -----------------------------------------------------------------------------
grant select on public.submissions to authenticated;
grant insert (submitter_id, title, description, category_id, subject_id, chapter_id, exam_year, examination_type_id)
  on public.submissions to authenticated;
grant update (title, description, category_id, subject_id, chapter_id, exam_year, examination_type_id, status)
  on public.submissions to authenticated;

create policy "read own or reviewer" on public.submissions for select to authenticated
  using (submitter_id = auth.uid() or private.has_permission('review_submissions'));
create policy "student create own pending" on public.submissions for insert to authenticated
  with check (submitter_id = auth.uid() and status = 'pending' and private.can_write());
-- Edits are allowed only while the submission is open (pending or waiting for the student's changes), and the
-- result must be 'pending' (edited / resubmitted) or 'withdrawn'. The trigger guard_submission_update repeats
-- the rule and also freezes the review fields.
create policy "student edit own open" on public.submissions for update to authenticated
  using (submitter_id = auth.uid() and status in ('pending', 'changes_requested'))
  with check (submitter_id = auth.uid() and status in ('pending', 'withdrawn') and private.can_write());

-- -----------------------------------------------------------------------------
-- moderation_logs: read-only. Written only by the review functions.
-- -----------------------------------------------------------------------------
grant select on public.moderation_logs to authenticated;
create policy "read as reviewer or submitter" on public.moderation_logs for select to authenticated
  using (
    private.has_permission('review_submissions')
    or private.has_permission('review_reports')
    or private.has_permission('unpublish_resources')
    or (submission_id is not null and private.is_own_submission(submission_id))
  );

-- -----------------------------------------------------------------------------
-- bookmarks: entirely private to their owner.
-- -----------------------------------------------------------------------------
grant select, insert, delete on public.bookmarks to authenticated;
create policy "read own" on public.bookmarks for select to authenticated using (user_id = auth.uid());
create policy "add own published" on public.bookmarks for insert to authenticated
  with check (
    user_id = auth.uid() and private.can_write() and private.resource_is_published(resource_id)
  );
create policy "remove own" on public.bookmarks for delete to authenticated using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- reports: students file reports about published resources and see their own. Reviewers see all and close
--   them through public.resolve_report().
-- -----------------------------------------------------------------------------
grant select on public.reports to authenticated;
grant insert (reporter_id, resource_id, reason, details) on public.reports to authenticated;

create policy "read own or reviewer" on public.reports for select to authenticated
  using (reporter_id = auth.uid() or private.has_permission('review_reports'));
create policy "report published as self" on public.reports for insert to authenticated
  with check (
    reporter_id = auth.uid() and private.can_write() and private.resource_is_published(resource_id)
  );

-- -----------------------------------------------------------------------------
-- notifications: yours only. You can mark them read or delete them, but you cannot create or edit them.
-- -----------------------------------------------------------------------------
grant select, delete on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;
create policy "read own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "mark own read" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own" on public.notifications for delete to authenticated using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- audit_logs and downloads: the owner can read them; nobody can write them from the API.
--   (Audit rows come from triggers and functions; downloads from public.record_download().)
-- -----------------------------------------------------------------------------
grant select on public.audit_logs to authenticated;
create policy "owner read" on public.audit_logs for select to authenticated using (private.is_owner());

grant select on public.downloads to authenticated;
create policy "owner read" on public.downloads for select to authenticated using (private.is_owner());
