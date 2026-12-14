-- =============================================================================
-- FreeNotesforU, Phase 3, migration 2 of 4: security functions and triggers
--
-- 1. Role helper functions used by the row-level security policies (schema `private`, not exposed by the API).
-- 2. A trigger that creates a profile and a STUDENT role for every new sign-up.
-- 3. Audit logging and guards (submission status rules, simple rate limits).
-- 4. The only ways to change roles, suspend users, review submissions and reports, or unpublish:
--    SECURITY DEFINER functions that check the caller's role on the server. The browser never decides.
--
-- Every function sets `search_path = ''` and uses fully qualified names. That prevents a malicious schema
-- from hijacking a function that runs with elevated rights.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Who is the caller? (used by the RLS policies in migration 3)
-- -----------------------------------------------------------------------------

grant usage on schema private to anon, authenticated, service_role;

-- The caller's role, or NULL when not signed in or when the account is suspended.
-- SECURITY DEFINER so that it can read user_roles without being blocked by that table's own policies.
create function private.current_user_role()
returns text
language sql stable security definer set search_path = ''
as $$
  select r.role
  from public.user_roles r
  join public.profiles p on p.id = r.user_id
  where r.user_id = auth.uid() and p.status = 'active'
$$;

create function private.is_owner()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_user_role() = 'owner', false) $$;

-- Moderators and owners.
create function private.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_user_role() in ('moderator', 'owner'), false) $$;

-- Owners have every permission. Moderators have exactly the permissions the owner granted them.
create function private.has_permission(p_permission text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select r.role = 'owner' or (r.role = 'moderator' and p_permission = any (r.permissions))
    from public.user_roles r
    join public.profiles p on p.id = r.user_id
    where r.user_id = auth.uid() and p.status = 'active'
  ), false)
$$;

create function private.is_active()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'active') $$;

-- Defense in depth: even if a project is misconfigured to allow unconfirmed sign-ins, an account whose e-mail
-- address has not been verified cannot write anything.
create function private.is_verified()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null) $$;

-- Verified, active user: allowed to create submissions, reports and bookmarks.
create function private.can_write()
returns boolean
language sql stable security definer set search_path = ''
as $$ select private.is_active() and private.is_verified() $$;

-- Row lookups that policies on OTHER tables need. They are functions (not sub-selects inside the policy) so that a
-- visitor, who has no access to the submissions table, can still be checked against it without an error.
create function private.is_own_submission(p_submission_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.submissions s where s.id = p_submission_id and s.submitter_id = auth.uid())
$$;

create function private.resource_is_published(p_resource_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.resources r where r.id = p_resource_id and r.status = 'published') $$;

revoke all on function
  private.current_user_role(), private.is_owner(), private.is_staff(), private.has_permission(text),
  private.is_active(), private.is_verified(), private.can_write(),
  private.is_own_submission(uuid), private.resource_is_published(uuid)
  from public;
grant execute on function
  private.current_user_role(), private.is_owner(), private.is_staff(), private.has_permission(text),
  private.is_active(), private.is_verified(), private.can_write(),
  private.is_own_submission(uuid), private.resource_is_published(uuid)
  to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. New sign-up -> profile + student role
-- -----------------------------------------------------------------------------

-- The role is ALWAYS 'student'. Sign-up metadata is typed by the user, so it is never trusted for the role;
-- only the display name is read from it, trimmed and length-limited.
create function private.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80);
  if v_name = '' then
    v_name := left(btrim(split_part(coalesce(new.email, ''), '@', 1)), 80);
  end if;
  if v_name = '' then
    v_name := 'Student';
  end if;

  insert into public.profiles (id, display_name) values (new.id, v_name);
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

revoke all on function private.handle_new_user() from public;

-- -----------------------------------------------------------------------------
-- 3a. Notifications and audit helpers (not callable from the browser)
-- -----------------------------------------------------------------------------

create function private.notify(
  p_user_id uuid, p_type text, p_title text, p_body text default null, p_link text default null
)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.notifications (user_id, type, title, body, link)
  values (p_user_id, p_type, p_title, left(p_body, 500), p_link)
$$;

create function private.write_audit(p_action text, p_entity_type text, p_entity_id uuid, p_details jsonb default '{}')
returns void
language sql security definer set search_path = ''
as $$
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, coalesce(p_details, '{}'::jsonb))
$$;

revoke all on function private.notify(uuid, text, text, text, text) from public;
revoke all on function private.write_audit(text, text, uuid, jsonb) from public;

-- Generic audit trigger: records WHO changed WHAT (the names of the changed columns, not their contents).
-- The first trigger argument names the primary-key column of the table.
create function private.audit_row_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_old     jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_new     jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  v_row     jsonb := coalesce(v_new, v_old);
  v_changed text[];
  v_details jsonb := '{}'::jsonb;
begin
  if tg_op = 'UPDATE' then
    select coalesce(array_agg(n.key order by n.key), '{}') into v_changed
    from jsonb_each(v_new) n
    where n.key <> 'updated_at' and n.value is distinct from (v_old -> n.key);
    if array_length(v_changed, 1) is null then
      return new;  -- nothing but updated_at changed; not worth a log entry
    end if;
    v_details := jsonb_build_object('changed', v_changed);
    if v_row ? 'status' then
      v_details := v_details || jsonb_build_object('status_from', v_old ->> 'status', 'status_to', v_new ->> 'status');
    end if;
  end if;

  -- Role changes are the most sensitive thing in the system, so they log the actual values.
  if tg_table_name = 'user_roles' then
    v_details := v_details || jsonb_build_object(
      'role_from', v_old ->> 'role', 'role_to', v_new ->> 'role',
      'permissions_to', coalesce(v_new -> 'permissions', '[]'::jsonb));
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (auth.uid(), lower(tg_op), tg_table_name, (v_row ->> tg_argv[0])::uuid, v_details);

  return coalesce(new, old);
end;
$$;
revoke all on function private.audit_row_change() from public;

do $$
declare t text;
begin
  foreach t in array array[
    'universities', 'faculties', 'programs', 'academic_periods', 'subjects', 'chapters',
    'resource_categories', 'examination_types', 'resources'
  ] loop
    execute format(
      'create trigger audit_row_change after insert or update or delete on public.%I
         for each row execute function private.audit_row_change(''id'')', t);
  end loop;
end $$;

create trigger audit_row_change after insert or update or delete on public.user_roles
  for each row execute function private.audit_row_change('user_id');

-- -----------------------------------------------------------------------------
-- 3b. Guards: submission status rules and simple rate limits
-- -----------------------------------------------------------------------------

-- A student editing their OWN submission directly through the API may only:
--   pending -> pending (edit), pending -> withdrawn, changes_requested -> pending (resubmit),
--   changes_requested -> withdrawn.
-- They can never touch review fields. Reviews go through review_submission(), which runs as the function
-- owner; in that case current_user is not 'authenticated', so this guard stands aside.
-- (This function must stay SECURITY INVOKER, otherwise current_user would always be its owner.)
create function private.guard_submission_update()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.submitter_id is distinct from old.submitter_id
       or new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at
       or new.review_note is distinct from old.review_note
       or new.resource_id is distinct from old.resource_id
       or new.created_at is distinct from old.created_at then
      raise exception 'Review fields cannot be changed' using errcode = '42501';
    end if;

    if not (old.status in ('pending', 'changes_requested') and new.status in ('pending', 'withdrawn')) then
      raise exception 'This status change is not allowed' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_submission_update before update on public.submissions
  for each row execute function private.guard_submission_update();

-- Simple abuse limits. These are a last line of defense inside the database; request-level rate limiting
-- is added by Edge Functions and Supabase Auth settings in later phases.
create function private.limit_submissions()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.submissions s where s.submitter_id = new.submitter_id and s.status = 'pending') >= 10 then
    raise exception 'You already have 10 submissions waiting for review. Please wait for a decision first.'
      using errcode = 'P0001';
  end if;
  if (select count(*) from public.submissions s
      where s.submitter_id = new.submitter_id and s.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Daily submission limit reached. Please try again tomorrow.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger limit_submissions before insert on public.submissions
  for each row execute function private.limit_submissions();

create function private.limit_reports()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.reports r
      where r.reporter_id = new.reporter_id and r.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many reports in a short time. Please try again later.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger limit_reports before insert on public.reports
  for each row execute function private.limit_reports();

create function private.limit_bookmarks()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.bookmarks b where b.user_id = new.user_id) >= 500 then
    raise exception 'Bookmark limit reached (500).' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger limit_bookmarks before insert on public.bookmarks
  for each row execute function private.limit_bookmarks();

revoke all on function
  private.guard_submission_update(), private.limit_submissions(), private.limit_reports(), private.limit_bookmarks()
  from public;

-- -----------------------------------------------------------------------------
-- 4. The privileged operations. Each checks the caller's role on the server.
-- -----------------------------------------------------------------------------

-- Owner only. Appoints or revokes moderators and owners and sets moderator permissions.
-- Invalid permission names are rejected by the CHECK constraint on user_roles.
create function public.set_user_role(p_user_id uuid, p_role text, p_permissions text[] default '{}')
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_old   public.user_roles;
  v_perms text[];
begin
  if auth.uid() is null or not private.is_owner() then
    raise exception 'Only the owner can change roles' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('student', 'moderator', 'owner') then
    raise exception 'Invalid role' using errcode = '22023';
  end if;

  select * into v_old from public.user_roles where user_id = p_user_id for update;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;

  -- The platform must always have at least one owner.
  if v_old.role = 'owner' and p_role <> 'owner'
     and (select count(*) from public.user_roles where role = 'owner') <= 1 then
    raise exception 'The last owner cannot be demoted' using errcode = '55000';
  end if;

  v_perms := case when p_role = 'moderator'
                  then (select coalesce(array_agg(distinct x order by x), '{}') from unnest(coalesce(p_permissions, '{}')) x)
                  else '{}'::text[] end;

  update public.user_roles
     set role = p_role, permissions = v_perms, granted_by = auth.uid()
   where user_id = p_user_id;

  if v_old.role is distinct from p_role then
    perform private.notify(p_user_id, 'role_change', 'Your role was updated',
                           'Your role on FreeNotesforU is now: ' || p_role || '.', null);
  end if;
end;
$$;

-- Owner only. Suspends or reactivates a student or moderator.
create function public.set_user_status(p_user_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_role text;
begin
  if auth.uid() is null or not private.is_owner() then
    raise exception 'Only the owner can change account status' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('active', 'suspended') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;

  select r.role into v_role from public.user_roles r where r.user_id = p_user_id;
  if v_role is null then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if v_role = 'owner' then
    raise exception 'An owner account cannot be suspended' using errcode = '55000';
  end if;

  update public.profiles set status = p_status where id = p_user_id;
  perform private.write_audit('set_status', 'profiles', p_user_id, jsonb_build_object('status', p_status));
end;
$$;

-- Rejects a pending submission, or asks the student for changes. A written reason is required.
-- Needs review_submissions plus the specific permission. Nobody can review their own submission.
-- (Approval is added in the phase that moves files between buckets: approving must create the public resource
--  and move the PDF in one step, which needs the storage integration.)
create function public.review_submission(p_submission_id uuid, p_decision text, p_note text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_sub    public.submissions;
  v_status text;
  v_note   text := btrim(coalesce(p_note, ''));
begin
  if auth.uid() is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('reject', 'request_changes') then
    raise exception 'Invalid decision' using errcode = '22023';
  end if;
  if not private.has_permission('review_submissions')
     or not private.has_permission(case p_decision when 'reject' then 'reject_submissions' else 'request_changes' end) then
    raise exception 'You do not have permission to do this' using errcode = '42501';
  end if;
  if v_note = '' then
    raise exception 'A reason is required' using errcode = '22023';
  end if;
  if char_length(v_note) > 1000 then
    raise exception 'The reason is too long (1000 characters maximum)' using errcode = '22023';
  end if;

  select * into v_sub from public.submissions where id = p_submission_id for update;
  if not found then
    raise exception 'Submission not found' using errcode = 'P0002';
  end if;
  if v_sub.submitter_id = auth.uid() then
    raise exception 'You cannot review your own submission' using errcode = '42501';
  end if;
  if v_sub.status <> 'pending' then
    raise exception 'Only pending submissions can be reviewed' using errcode = '55000';
  end if;

  v_status := case p_decision when 'reject' then 'rejected' else 'changes_requested' end;

  update public.submissions
     set status = v_status, reviewed_by = auth.uid(), reviewed_at = now(), review_note = v_note
   where id = p_submission_id;

  insert into public.moderation_logs (actor_id, action, submission_id, note)
  values (auth.uid(), p_decision, p_submission_id, v_note);

  perform private.notify(
    v_sub.submitter_id, 'submission_update',
    case p_decision when 'reject' then 'Your submission was not approved' else 'Changes requested on your submission' end,
    v_note, '/student/submissions');
end;
$$;

-- Closes a report as resolved or dismissed. Needs review_reports.
create function public.resolve_report(p_report_id uuid, p_decision text, p_note text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_report public.reports;
  v_note   text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if auth.uid() is null or not private.has_permission('review_reports') then
    raise exception 'You do not have permission to do this' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('resolve', 'dismiss') then
    raise exception 'Invalid decision' using errcode = '22023';
  end if;
  if v_note is not null and char_length(v_note) > 1000 then
    raise exception 'The note is too long (1000 characters maximum)' using errcode = '22023';
  end if;

  select * into v_report from public.reports where id = p_report_id for update;
  if not found then
    raise exception 'Report not found' using errcode = 'P0002';
  end if;
  if v_report.status not in ('open', 'reviewing') then
    raise exception 'This report is already closed' using errcode = '55000';
  end if;

  update public.reports
     set status = case p_decision when 'resolve' then 'resolved' else 'dismissed' end,
         resolved_by = auth.uid(), resolved_at = now(), resolution_note = v_note
   where id = p_report_id;

  insert into public.moderation_logs (actor_id, action, resource_id, report_id, note)
  values (auth.uid(), case p_decision when 'resolve' then 'report_resolved' else 'report_dismissed' end,
          v_report.resource_id, p_report_id, v_note);

  perform private.notify(v_report.reporter_id, 'report_update', 'Your report was reviewed',
                         'Thank you for helping keep FreeNotesforU reliable.', null);
end;
$$;

-- Takes a published resource offline. Needs unpublish_resources (the owner always has it). A reason is required.
create function public.unpublish_resource(p_resource_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_status text;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  if auth.uid() is null or not private.has_permission('unpublish_resources') then
    raise exception 'You do not have permission to do this' using errcode = '42501';
  end if;
  if v_reason = '' or char_length(v_reason) > 1000 then
    raise exception 'A reason (1 to 1000 characters) is required' using errcode = '22023';
  end if;

  select status into v_status from public.resources where id = p_resource_id for update;
  if not found then
    raise exception 'Resource not found' using errcode = 'P0002';
  end if;
  if v_status <> 'published' then
    raise exception 'Only published resources can be unpublished' using errcode = '55000';
  end if;

  update public.resources set status = 'unpublished' where id = p_resource_id;
  insert into public.moderation_logs (actor_id, action, resource_id, note)
  values (auth.uid(), 'unpublish', p_resource_id, v_reason);
end;
$$;

-- Records one download of a PUBLISHED resource. Visitors do not need an account. Returns false for anything else.
-- NOTE: a database function cannot rate-limit anonymous callers (it has no identity to count). Counting is
-- therefore not shown anywhere yet; request-level protection is added with the Edge Functions that serve files.
create function public.record_download(p_resource_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.resources r where r.id = p_resource_id and r.status = 'published') then
    return false;
  end if;
  insert into public.downloads (resource_id, user_id) values (p_resource_id, auth.uid());
  return true;
end;
$$;

-- By default Postgres lets everyone run new functions. Close that, then open only what is intended.
revoke all on function public.set_user_role(uuid, text, text[]) from public, anon, authenticated;
revoke all on function public.set_user_status(uuid, text) from public, anon, authenticated;
revoke all on function public.review_submission(uuid, text, text) from public, anon, authenticated;
revoke all on function public.resolve_report(uuid, text, text) from public, anon, authenticated;
revoke all on function public.unpublish_resource(uuid, text) from public, anon, authenticated;
revoke all on function public.record_download(uuid) from public, anon, authenticated;

-- These check the caller's role themselves, so they may be called by signed-in users.
grant execute on function public.set_user_role(uuid, text, text[]) to authenticated;
grant execute on function public.set_user_status(uuid, text) to authenticated;
grant execute on function public.review_submission(uuid, text, text) to authenticated;
grant execute on function public.resolve_report(uuid, text, text) to authenticated;
grant execute on function public.unpublish_resource(uuid, text) to authenticated;
-- Visitors may record downloads of published files.
grant execute on function public.record_download(uuid) to anon, authenticated;
