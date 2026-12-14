// Database permission tests (Phase 3).
//
// These load the real migrations into PGlite (Postgres compiled to WebAssembly, no server needed) and then
// run queries AS each kind of user, exactly the way Supabase does: by switching to the `anon` or
// `authenticated` database role and setting the JWT claims that auth.uid() reads.
//
// Run with:  npm run test:db   (or `npm test`, which includes it)
//
// What this proves: the DATABASE refuses forbidden actions on its own. It does not test Supabase Auth itself
// (e-mails, tokens), only the rules that sit behind it.

import { describe, test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'

const here = dirname(fileURLToPath(import.meta.url))
const db = new PGlite()

// ------------------------------------------------------------------ test users (fixed ids)
const ID = {
  alice: '00000000-0000-4000-8000-00000000000a', // student
  bob: '00000000-0000-4000-8000-00000000000b', // another student
  modLimited: '00000000-0000-4000-8000-0000000000a1', // moderator: review + reject only
  modFull: '00000000-0000-4000-8000-0000000000a2', // moderator: every permission
  owner: '00000000-0000-4000-8000-0000000000f1',
  unverified: '00000000-0000-4000-8000-0000000000c1', // signed up, e-mail not confirmed
}
const ALL_PERMISSIONS = [
  'review_submissions', 'preview_pending', 'approve_resources', 'reject_submissions',
  'request_changes', 'review_reports', 'unpublish_resources',
]

// ------------------------------------------------------------------ helpers
/** Runs SQL as the database superuser (fixtures and assertions about stored data). */
async function admin(text, params = []) {
  await db.query(`select set_config('request.jwt.claims', '', false)`)
  return db.query(text, params)
}

/** Runs SQL as a visitor ('anon') or as the signed-in user with that id, like the Supabase API does. */
async function as(who, text, params = []) {
  const claims = who === 'anon' ? '' : JSON.stringify({ sub: who, role: 'authenticated' })
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims])
  await db.exec(`set role ${who === 'anon' ? 'anon' : 'authenticated'}`)
  try {
    return await db.query(text, params)
  } finally {
    await db.exec('reset role')
  }
}

const ids = (result) => result.rows.map((row) => row.id)

/** The statement must fail. `pattern` checks it failed for the right reason. */
async function denied(who, text, pattern = /./, params = []) {
  await assert.rejects(as(who, text, params), pattern)
}

/** An UPDATE/DELETE that RLS filters down to zero rows does not error; it silently changes nothing. */
async function changesNothing(who, text, params = []) {
  const result = await as(who, text, params)
  assert.equal(result.affectedRows, 0)
}

let uuidCounter = 0
const uuid = () => `10000000-0000-4000-8000-${String(++uuidCounter).padStart(12, '0')}`

// ------------------------------------------------------------------ fixtures
const F = {}

before(async () => {
  await db.exec(readFileSync(join(here, 'auth_stub.sql'), 'utf8'))
  const dir = join(here, '..', 'migrations')
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(join(dir, file), 'utf8'))
  }

  // People. The sign-up trigger gives each one a profile and a STUDENT role.
  const people = [
    ['alice', 'alice@example.com', true], ['bob', 'bob@example.com', true],
    ['modLimited', 'mod1@example.com', true], ['modFull', 'mod2@example.com', true],
    ['owner', 'owner@example.com', true], ['unverified', 'new@example.com', false],
  ]
  for (const [key, email, verified] of people) {
    await admin(
      `insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
       values ($1, $2, ${verified ? 'now()' : 'null'}, $3)`,
      [ID[key], email, JSON.stringify({ display_name: key })],
    )
  }
  // Bootstrap the owner and two moderators the way the setup guide describes (done by the project owner in the SQL editor).
  await admin(`update public.user_roles set role = 'owner' where user_id = $1`, [ID.owner])
  await admin(
    `update public.user_roles set role = 'moderator', permissions = $2 where user_id = $1`,
    [ID.modLimited, ['review_submissions', 'reject_submissions']],
  )
  await admin(
    `update public.user_roles set role = 'moderator', permissions = $2 where user_id = $1`,
    [ID.modFull, ALL_PERMISSIONS],
  )

  // Academic structure: two universities so that "mismatch" rules can be tested.
  const one = async (text, params) => (await admin(text, params)).rows[0].id
  F.uni = await one(`insert into public.universities (slug, name) values ('uni-one', 'Sample University One') returning id`)
  F.uni2 = await one(`insert into public.universities (slug, name) values ('uni-two', 'Sample University Two') returning id`)
  F.fac = await one(`insert into public.faculties (university_id, slug, name) values ($1, 'science', 'Sample Science') returning id`, [F.uni])
  F.fac2 = await one(`insert into public.faculties (university_id, slug, name) values ($1, 'arts', 'Sample Arts') returning id`, [F.uni2])
  F.prog = await one(`insert into public.programs (university_id, faculty_id, slug, name) values ($1, $2, 'bca', 'Sample BCA') returning id`, [F.uni, F.fac])
  F.prog2 = await one(`insert into public.programs (university_id, slug, name) values ($1, 'ba', 'Sample BA') returning id`, [F.uni2])
  F.period = await one(`insert into public.academic_periods (program_id, number, name) values ($1, 1, 'Semester 1') returning id`, [F.prog])
  F.period2 = await one(`insert into public.academic_periods (program_id, number, name) values ($1, 1, 'Year 1') returning id`, [F.prog2])
  F.subject = await one(`insert into public.subjects (program_id, period_id, code, name) values ($1, $2, 'S101', 'Sample Subject') returning id`, [F.prog, F.period])
  F.chapter = await one(`insert into public.chapters (subject_id, number, title) values ($1, 1, 'Sample Chapter') returning id`, [F.subject])
  F.cat = (await admin(`select id from public.resource_categories where slug = 'study-notes'`)).rows[0].id

  // Resources in three states, and their files.
  const resource = (title, status) =>
    one(
      `insert into public.resources (title, category_id, subject_id, status, published_at)
       values ($1, $2, $3, $4, ${status === 'published' ? 'now()' : 'null'}) returning id`,
      [title, F.cat, F.subject, status],
    )
  F.pub = await resource('Sample published', 'published')
  F.draft = await resource('Sample draft', 'draft')
  F.unpub = await resource('Sample unpublished', 'unpublished')
  const file = (key, bucket, owner) =>
    admin(
      `insert into public.resource_files (${owner.col}, bucket, storage_key, original_filename, mime_type, size_bytes)
       values ($1, $2, $3, 'sample.pdf', 'application/pdf', 1000)`,
      [owner.id, bucket, key],
    )
  await file('published/pub.pdf', 'freenotes-published', { col: 'resource_id', id: F.pub })
  await file('pending/draft.pdf', 'freenotes-pending', { col: 'resource_id', id: F.draft })

  // Two open student submissions with private files.
  const submission = (submitter, title) =>
    one(
      `insert into public.submissions (submitter_id, title, category_id, subject_id) values ($1, $2, $3, $4) returning id`,
      [submitter, title, F.cat, F.subject],
    )
  F.subAlice = await submission(ID.alice, 'Alice notes')
  F.subBob = await submission(ID.bob, 'Bob notes')
  await file('pending/alice.pdf', 'freenotes-pending', { col: 'submission_id', id: F.subAlice })
  await file('pending/bob.pdf', 'freenotes-pending', { col: 'submission_id', id: F.subBob })

  // A report from Alice about the published resource.
  F.reportAlice = await one(
    `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'broken_file') returning id`,
    [ID.alice, F.pub],
  )
  await admin(`insert into public.bookmarks (user_id, resource_id) values ($1, $2)`, [ID.alice, F.pub])
  await admin(`insert into public.notifications (user_id, type, title) values ($1, 'system', 'Welcome')`, [ID.alice])
})

// =============================================================================
describe('sign-up', () => {
  test('creates a profile and a STUDENT role automatically', async () => {
    const profile = await admin(`select display_name, status from public.profiles where id = $1`, [ID.alice])
    assert.equal(profile.rows[0].display_name, 'alice')
    assert.equal(profile.rows[0].status, 'active')
    const role = await admin(`select role, permissions from public.user_roles where user_id = $1`, [ID.bob])
    assert.equal(role.rows[0].role, 'student')
    assert.deepEqual(role.rows[0].permissions, [])
  })

  test('a role typed into the sign-up form is ignored', async () => {
    const id = uuid()
    await admin(
      `insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values ($1, 'evil@example.com', now(), $2)`,
      [id, JSON.stringify({ role: 'owner', display_name: '  Mallory  ', is_admin: true })],
    )
    const row = await admin(
      `select p.display_name, r.role from public.profiles p join public.user_roles r on r.user_id = p.id where p.id = $1`, [id])
    assert.equal(row.rows[0].role, 'student')
    assert.equal(row.rows[0].display_name, 'Mallory')
  })

  test('display name falls back to the e-mail name and is length-limited', async () => {
    const a = uuid(), b = uuid()
    await admin(`insert into auth.users (id, email, email_confirmed_at) values ($1, 'fallback.name@example.com', now())`, [a])
    await admin(`insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values ($1, 'long@example.com', now(), $2)`,
      [b, JSON.stringify({ display_name: 'x'.repeat(500) })])
    const names = await admin(`select id, display_name from public.profiles where id in ($1, $2)`, [a, b])
    const byId = Object.fromEntries(names.rows.map((r) => [r.id, r.display_name]))
    assert.equal(byId[a], 'fallback.name')
    assert.equal(byId[b].length, 80)
  })
})

// =============================================================================
describe('anonymous visitor', () => {
  test('can read the public academic structure and categories', async () => {
    assert.ok((await as('anon', `select 1 from public.universities`)).rows.length >= 2)
    assert.ok((await as('anon', `select 1 from public.programs`)).rows.length >= 2)
    assert.ok((await as('anon', `select 1 from public.subjects`)).rows.length >= 1)
    assert.equal((await as('anon', `select 1 from public.resource_categories`)).rows.length, 6)
    assert.equal((await as('anon', `select 1 from public.examination_types`)).rows.length, 4)
  })

  test('sees ONLY published resources, never drafts or unpublished ones', async () => {
    const seen = ids(await as('anon', `select id from public.resources`))
    assert.ok(seen.includes(F.pub))
    assert.ok(!seen.includes(F.draft))
    assert.ok(!seen.includes(F.unpub))
    assert.equal((await as('anon', `select id from public.resources where id = $1`, [F.draft])).rows.length, 0)
  })

  test('sees only the PUBLISHED file of a published resource, never a pending file', async () => {
    const keys = (await as('anon', `select storage_key from public.resource_files`)).rows.map((r) => r.storage_key)
    assert.deepEqual(keys, ['published/pub.pdf'])
  })

  test('cannot read anything private', async () => {
    for (const table of ['profiles', 'user_roles', 'submissions', 'moderation_logs', 'bookmarks', 'reports',
                         'notifications', 'audit_logs', 'downloads']) {
      await denied('anon', `select * from public.${table}`, /permission denied/)
    }
  })

  test('cannot create or change anything', async () => {
    await denied('anon', `insert into public.universities (slug, name) values ('x', 'X')`, /permission denied/)
    await denied('anon', `update public.universities set name = 'Hacked'`, /permission denied/)
    await denied('anon', `delete from public.universities`, /permission denied/)
    await denied('anon', `insert into public.resources (title, category_id, subject_id, status, published_at)
                          values ('Hack', $1, $2, 'published', now())`, /permission denied/, [F.cat, F.subject])
    await denied('anon', `insert into public.submissions (submitter_id, title, category_id, subject_id)
                          values ($1, 'x', $2, $3)`, /permission denied/, [ID.alice, F.cat, F.subject])
  })

  test('cannot use the privileged functions', async () => {
    await denied('anon', `select public.set_user_role($1, 'owner')`, /permission denied for function/, [ID.alice])
    await denied('anon', `select public.set_user_status($1, 'suspended')`, /permission denied for function/, [ID.alice])
    await denied('anon', `select public.review_submission($1, 'reject', 'no')`, /permission denied for function/, [F.subAlice])
    await denied('anon', `select public.unpublish_resource($1, 'no')`, /permission denied for function/, [F.pub])
  })

  test('can record a download of a published resource only', async () => {
    assert.equal((await as('anon', `select public.record_download($1) as ok`, [F.pub])).rows[0].ok, true)
    assert.equal((await as('anon', `select public.record_download($1) as ok`, [F.draft])).rows[0].ok, false)
    assert.equal((await as('anon', `select public.record_download($1) as ok`, [uuid()])).rows[0].ok, false)
    await denied('anon', `insert into public.downloads (resource_id) values ($1)`, /permission denied/, [F.pub])
  })
})

// =============================================================================
describe('student (Alice)', () => {
  test('sees only her own profile, and her own role', async () => {
    assert.deepEqual(ids(await as(ID.alice, `select id from public.profiles`)), [ID.alice])
    const roles = await as(ID.alice, `select user_id, role from public.user_roles`)
    assert.equal(roles.rows.length, 1)
    assert.equal(roles.rows[0].role, 'student')
  })

  test('can edit her display name but nothing else on her profile', async () => {
    await as(ID.alice, `update public.profiles set display_name = 'Alice B.' where id = $1`, [ID.alice])
    assert.equal((await admin(`select display_name from public.profiles where id = $1`, [ID.alice])).rows[0].display_name, 'Alice B.')
    await denied(ID.alice, `update public.profiles set status = 'active' where id = $1`, /permission denied/, [ID.alice])
    await denied(ID.alice, `update public.profiles set id = $2 where id = $1`, /permission denied/, [ID.alice, uuid()])
  })

  test('cannot edit another student\'s profile', async () => {
    await changesNothing(ID.alice, `update public.profiles set display_name = 'Hacked' where id = $1`, [ID.bob])
    assert.equal((await admin(`select display_name from public.profiles where id = $1`, [ID.bob])).rows[0].display_name, 'bob')
  })

  test('cannot make herself a moderator or owner (every route is closed)', async () => {
    await denied(ID.alice, `update public.user_roles set role = 'owner' where user_id = $1`, /permission denied/, [ID.alice])
    await denied(ID.alice, `insert into public.user_roles (user_id, role) values ($1, 'owner')`, /permission denied/, [uuid()])
    await denied(ID.alice, `delete from public.user_roles where user_id = $1`, /permission denied/, [ID.alice])
    await denied(ID.alice, `select public.set_user_role($1, 'owner')`, /Only the owner can change roles/, [ID.alice])
    await denied(ID.alice, `select public.set_user_role($1, 'moderator', $2)`, /Only the owner/, [ID.alice, ALL_PERMISSIONS])
    assert.equal((await admin(`select role from public.user_roles where user_id = $1`, [ID.alice])).rows[0].role, 'student')
  })

  test('cannot suspend or reactivate anyone', async () => {
    await denied(ID.alice, `select public.set_user_status($1, 'suspended')`, /Only the owner/, [ID.bob])
  })

  test('sees published resources only (no drafts), like a visitor', async () => {
    const seen = ids(await as(ID.alice, `select id from public.resources`))
    assert.deepEqual(seen, [F.pub])
  })

  test('cannot create, change or publish resources', async () => {
    await denied(ID.alice, `insert into public.resources (title, category_id, subject_id, status, published_at)
                            values ('Hack', $1, $2, 'published', now())`, /row-level security/, [F.cat, F.subject])
    await changesNothing(ID.alice, `update public.resources set title = 'Hacked'`)
    await changesNothing(ID.alice, `update public.resources set status = 'published', published_at = now() where id = $1`, [F.draft])
    await denied(ID.alice, `delete from public.resources`, /permission denied/)
  })

  test('cannot change the academic structure', async () => {
    await denied(ID.alice, `insert into public.universities (slug, name) values ('x', 'X')`, /row-level security/)
    await changesNothing(ID.alice, `update public.universities set name = 'Hacked'`)
    await denied(ID.alice, `insert into public.resource_categories (slug, name) values ('x', 'X')`, /row-level security/)
  })

  test('can read her own submission and its private file, not Bob\'s', async () => {
    assert.deepEqual(ids(await as(ID.alice, `select id from public.submissions`)), [F.subAlice])
    const keys = (await as(ID.alice, `select storage_key from public.resource_files order by storage_key`)).rows.map((r) => r.storage_key)
    assert.deepEqual(keys, ['pending/alice.pdf', 'published/pub.pdf'])
  })

  test('can create a pending submission', async () => {
    const result = await as(ID.alice,
      `insert into public.submissions (submitter_id, title, category_id, subject_id, chapter_id)
       values ($1, 'My new notes', $2, $3, $4) returning status`, [ID.alice, F.cat, F.subject, F.chapter])
    assert.equal(result.rows[0].status, 'pending')
  })

  test('cannot submit on behalf of someone else', async () => {
    await denied(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id)
                            values ($1, 'Fake', $2, $3)`, /row-level security/, [ID.bob, F.cat, F.subject])
  })

  test('cannot create a submission that is already approved, or set review fields', async () => {
    await denied(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id, status)
                            values ($1, 'x', $2, $3, 'approved')`, /permission denied/, [ID.alice, F.cat, F.subject])
    await denied(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id, reviewed_by)
                            values ($1, 'x', $2, $3, $1)`, /permission denied/, [ID.alice, F.cat, F.subject])
  })

  test('cannot approve her own submission', async () => {
    await denied(ID.alice, `update public.submissions set status = 'approved' where id = $1`, /row-level security|not allowed/, [F.subAlice])
    await denied(ID.alice, `update public.submissions set reviewed_by = $2, review_note = 'fine' where id = $1`, /permission denied/, [F.subAlice, ID.alice])
    await denied(ID.alice, `update public.submissions set resource_id = $2 where id = $1`, /permission denied/, [F.subAlice, F.pub])
    assert.equal((await admin(`select status from public.submissions where id = $1`, [F.subAlice])).rows[0].status, 'pending')
  })

  test('cannot read or change Bob\'s submission', async () => {
    assert.equal((await as(ID.alice, `select id from public.submissions where id = $1`, [F.subBob])).rows.length, 0)
    await changesNothing(ID.alice, `update public.submissions set title = 'Hacked' where id = $1`, [F.subBob])
    await changesNothing(ID.alice, `update public.submissions set status = 'withdrawn' where id = $1`, [F.subBob])
  })

  test('can edit and withdraw her own open submission', async () => {
    const id = (await as(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id)
                                    values ($1, 'Draft title', $2, $3) returning id`, [ID.alice, F.cat, F.subject])).rows[0].id
    await as(ID.alice, `update public.submissions set title = 'Better title' where id = $1`, [id])
    await as(ID.alice, `update public.submissions set status = 'withdrawn' where id = $1`, [id])
    assert.equal((await admin(`select status, title from public.submissions where id = $1`, [id])).rows[0].status, 'withdrawn')
    // once withdrawn it is closed: no more edits
    await changesNothing(ID.alice, `update public.submissions set title = 'Reopened' where id = $1`, [id])
  })

  test('cannot delete submissions', async () => {
    await denied(ID.alice, `delete from public.submissions where id = $1`, /permission denied/, [F.subAlice])
  })

  test('private tables stay private', async () => {
    assert.equal((await as(ID.alice, `select * from public.audit_logs`)).rows.length, 0)
    assert.equal((await as(ID.alice, `select * from public.downloads`)).rows.length, 0)
    assert.equal((await as(ID.alice, `select * from public.moderation_logs where submission_id = $1`, [F.subBob])).rows.length, 0)
    await denied(ID.alice, `insert into public.audit_logs (action, entity_type) values ('x', 'y')`, /permission denied/)
    await denied(ID.alice, `insert into public.moderation_logs (action) values ('reject')`, /permission denied/)
    await denied(ID.alice, `insert into public.notifications (user_id, type, title) values ($1, 'system', 'x')`, /permission denied/, [ID.alice])
    await denied(ID.alice, `select public.review_submission($1, 'reject', 'x')`, /do not have permission/, [F.subBob])
    await denied(ID.alice, `select public.unpublish_resource($1, 'x')`, /do not have permission/, [F.pub])
    await denied(ID.alice, `select public.resolve_report($1, 'dismiss', 'x')`, /do not have permission/, [F.reportAlice])
  })

  test('bookmarks: own only, published resources only, not for someone else', async () => {
    await as(ID.bob, `insert into public.bookmarks (user_id, resource_id) values ($1, $2)`, [ID.bob, F.pub])
    assert.deepEqual((await as(ID.alice, `select user_id from public.bookmarks`)).rows.map((r) => r.user_id), [ID.alice])
    await denied(ID.alice, `insert into public.bookmarks (user_id, resource_id) values ($1, $2)`, /row-level security/, [ID.bob, F.pub])
    await denied(ID.alice, `insert into public.bookmarks (user_id, resource_id) values ($1, $2)`, /row-level security/, [ID.alice, F.draft])
    await changesNothing(ID.alice, `delete from public.bookmarks where user_id = $1`, [ID.bob])
  })

  test('reports: can report a published resource, only once while open, and sees only her own', async () => {
    await as(ID.bob, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, [ID.bob, F.pub])
    assert.deepEqual((await as(ID.alice, `select reporter_id from public.reports`)).rows.map((r) => r.reporter_id), [ID.alice])
    await denied(ID.alice, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, /duplicate key/, [ID.alice, F.pub])
    await denied(ID.alice, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, /row-level security/, [ID.alice, F.draft])
    await denied(ID.alice, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, /row-level security/, [ID.bob, F.pub])
    await denied(ID.alice, `insert into public.reports (reporter_id, resource_id, reason, status) values ($1, $2, 'spam', 'resolved')`, /permission denied/, [ID.alice, F.pub])
    await denied(ID.alice, `update public.reports set status = 'resolved' where id = $1`, /permission denied/, [F.reportAlice])
  })

  test('notifications: reads and marks her own, cannot edit the text or touch others', async () => {
    assert.equal((await as(ID.alice, `select id from public.notifications`)).rows.length >= 1, true)
    await as(ID.alice, `update public.notifications set is_read = true where user_id = $1`, [ID.alice])
    await denied(ID.alice, `update public.notifications set title = 'Hacked'`, /permission denied/)
    assert.equal((await as(ID.bob, `select id from public.notifications where user_id = $1`, [ID.alice])).rows.length, 0)
    await changesNothing(ID.bob, `update public.notifications set is_read = true where user_id = $1`, [ID.alice])
  })

  test('cannot create a file record directly', async () => {
    await denied(ID.alice, `insert into public.resource_files (submission_id, bucket, storage_key, original_filename, mime_type, size_bytes)
                            values ($1, 'freenotes-published', 'published/steal.pdf', 'a.pdf', 'application/pdf', 10)`, /row-level security/, [F.subAlice])
  })
})

// =============================================================================
describe('second student (Bob) sees none of Alice\'s private data', () => {
  test('submission, file, report and notification of Alice are invisible', async () => {
    assert.deepEqual(ids(await as(ID.bob, `select id from public.submissions`)), [F.subBob])
    const keys = (await as(ID.bob, `select storage_key from public.resource_files order by storage_key`)).rows.map((r) => r.storage_key)
    assert.deepEqual(keys, ['pending/bob.pdf', 'published/pub.pdf'])
    assert.equal((await as(ID.bob, `select id from public.reports where reporter_id = $1`, [ID.alice])).rows.length, 0)
    assert.equal((await as(ID.bob, `select id from public.profiles where id = $1`, [ID.alice])).rows.length, 0)
  })
})

// =============================================================================
describe('unverified e-mail address', () => {
  test('can read public content but cannot write anything', async () => {
    assert.ok((await as(ID.unverified, `select id from public.resources`)).rows.length >= 1)
    await denied(ID.unverified, `insert into public.submissions (submitter_id, title, category_id, subject_id)
                                 values ($1, 'x', $2, $3)`, /row-level security/, [ID.unverified, F.cat, F.subject])
    await denied(ID.unverified, `insert into public.bookmarks (user_id, resource_id) values ($1, $2)`, /row-level security/, [ID.unverified, F.pub])
    await denied(ID.unverified, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, /row-level security/, [ID.unverified, F.pub])
  })
})

// =============================================================================
describe('moderator with limited permissions (review + reject only)', () => {
  test('sees every submission (review_submissions) but not the pending files (no preview_pending)', async () => {
    const seen = ids(await as(ID.modLimited, `select id from public.submissions`))
    assert.ok(seen.includes(F.subAlice) && seen.includes(F.subBob))
    const keys = (await as(ID.modLimited, `select storage_key from public.resource_files`)).rows.map((r) => r.storage_key)
    assert.deepEqual(keys, ['published/pub.pdf'])
  })

  test('cannot see draft resources, all reports, or the audit log', async () => {
    assert.deepEqual(ids(await as(ID.modLimited, `select id from public.resources`)), [F.pub])
    assert.equal((await as(ID.modLimited, `select id from public.reports`)).rows.length, 0)
    assert.equal((await as(ID.modLimited, `select * from public.audit_logs`)).rows.length, 0)
  })

  test('cannot promote themselves or anyone else, or touch roles', async () => {
    await denied(ID.modLimited, `select public.set_user_role($1, 'owner')`, /Only the owner/, [ID.modLimited])
    await denied(ID.modLimited, `select public.set_user_role($1, 'moderator', $2)`, /Only the owner/, [ID.modLimited, ALL_PERMISSIONS])
    await denied(ID.modLimited, `update public.user_roles set permissions = $2 where user_id = $1`, /permission denied/, [ID.modLimited, ALL_PERMISSIONS])
    await denied(ID.modLimited, `select public.set_user_status($1, 'suspended')`, /Only the owner/, [ID.alice])
    const role = await as(ID.modLimited, `select role, permissions from public.user_roles`)
    assert.equal(role.rows.length, 1) // only their own row
    assert.deepEqual(role.rows[0].permissions, ['review_submissions', 'reject_submissions'])
  })

  test('cannot write resources, academic data or submissions directly', async () => {
    await changesNothing(ID.modLimited, `update public.resources set status = 'unpublished' where id = $1`, [F.pub])
    await denied(ID.modLimited, `insert into public.universities (slug, name) values ('x', 'X')`, /row-level security/)
    await changesNothing(ID.modLimited, `update public.submissions set status = 'approved' where id = $1`, [F.subBob])
    await denied(ID.modLimited, `update public.submissions set status = 'rejected', review_note = 'x' where id = $1`, /permission denied/, [F.subBob])
  })

  test('can reject a pending submission, but only with a reason', async () => {
    await denied(ID.modLimited, `select public.review_submission($1, 'reject', '   ')`, /reason is required/, [F.subBob])
    await as(ID.modLimited, `select public.review_submission($1, 'reject', 'Not a study resource')`, [F.subBob])
    const row = (await admin(`select status, reviewed_by, review_note, reviewed_at is not null as at from public.submissions where id = $1`, [F.subBob])).rows[0]
    assert.equal(row.status, 'rejected')
    assert.equal(row.reviewed_by, ID.modLimited)
    assert.equal(row.review_note, 'Not a study resource')
    assert.equal(row.at, true)
  })

  test('the rejection is logged and the student is notified and can read the reason', async () => {
    const log = await admin(`select actor_id, action, note from public.moderation_logs where submission_id = $1`, [F.subBob])
    assert.deepEqual(log.rows, [{ actor_id: ID.modLimited, action: 'reject', note: 'Not a study resource' }])
    const note = await as(ID.bob, `select type, body from public.notifications where user_id = $1 order by created_at desc`, [ID.bob])
    assert.equal(note.rows[0].type, 'submission_update')
    assert.equal(note.rows[0].body, 'Not a study resource')
    const own = await as(ID.bob, `select action from public.moderation_logs`)
    assert.deepEqual(own.rows, [{ action: 'reject' }])
  })

  test('a closed submission cannot be reviewed again, and the student cannot reopen it', async () => {
    await denied(ID.modLimited, `select public.review_submission($1, 'reject', 'again')`, /Only pending/, [F.subBob])
    await changesNothing(ID.bob, `update public.submissions set status = 'pending' where id = $1`, [F.subBob])
  })

  test('lacks request_changes, unpublish and report permissions', async () => {
    await denied(ID.modLimited, `select public.review_submission($1, 'request_changes', 'fix it')`, /do not have permission/, [F.subAlice])
    await denied(ID.modLimited, `select public.unpublish_resource($1, 'bad')`, /do not have permission/, [F.pub])
    await denied(ID.modLimited, `select public.resolve_report($1, 'resolve', 'ok')`, /do not have permission/, [F.reportAlice])
  })

  test('cannot approve: there is no approve operation yet (it arrives with file storage)', async () => {
    await denied(ID.modLimited, `select public.review_submission($1, 'approve', 'ok')`, /Invalid decision/, [F.subAlice])
  })
})

// =============================================================================
describe('moderator with every permission', () => {
  test('can preview pending files and see drafts-excluded resources and all reports', async () => {
    const keys = (await as(ID.modFull, `select storage_key from public.resource_files order by storage_key`)).rows.map((r) => r.storage_key)
    assert.deepEqual(keys, ['pending/alice.pdf', 'pending/bob.pdf', 'published/pub.pdf'])
    const resources = ids(await as(ID.modFull, `select id from public.resources`))
    assert.ok(resources.includes(F.pub) && resources.includes(F.unpub))
    assert.ok(!resources.includes(F.draft), 'drafts stay owner-only')
    assert.ok((await as(ID.modFull, `select id from public.reports`)).rows.length >= 2)
  })

  test('can request changes; the student sees the reason and can resubmit', async () => {
    await as(ID.modFull, `select public.review_submission($1, 'request_changes', 'Please add the chapter number')`, [F.subAlice])
    const row = (await as(ID.alice, `select status, review_note from public.submissions where id = $1`, [F.subAlice])).rows[0]
    assert.deepEqual(row, { status: 'changes_requested', review_note: 'Please add the chapter number' })
    // editing means resubmitting
    await as(ID.alice, `update public.submissions set title = 'Alice notes (fixed)', status = 'pending' where id = $1`, [F.subAlice])
    assert.equal((await admin(`select status from public.submissions where id = $1`, [F.subAlice])).rows[0].status, 'pending')
    // ...but she cannot change the review fields or approve it herself while doing so
    await denied(ID.alice, `update public.submissions set status = 'approved' where id = $1`, /row-level security|not allowed/, [F.subAlice])
  })

  test('cannot review their own submission', async () => {
    const id = (await admin(`insert into public.submissions (submitter_id, title, category_id, subject_id)
                             values ($1, 'Moderator notes', $2, $3) returning id`, [ID.modFull, F.cat, F.subject])).rows[0].id
    await denied(ID.modFull, `select public.review_submission($1, 'reject', 'x')`, /own submission/, [id])
  })

  test('can resolve a report; the reporter is told', async () => {
    await as(ID.modFull, `select public.resolve_report($1, 'resolve', 'File replaced')`, [F.reportAlice])
    const r = (await admin(`select status, resolved_by from public.reports where id = $1`, [F.reportAlice])).rows[0]
    assert.deepEqual(r, { status: 'resolved', resolved_by: ID.modFull })
    await denied(ID.modFull, `select public.resolve_report($1, 'dismiss', 'x')`, /already closed/, [F.reportAlice])
    assert.ok((await as(ID.alice, `select 1 from public.notifications where type = 'report_update'`)).rows.length >= 1)
    // the report is closed, so Alice may report the resource again
    await as(ID.alice, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'other')`, [ID.alice, F.pub])
  })

  test('can unpublish a resource (with a reason) but not edit it', async () => {
    const id = (await admin(`insert into public.resources (title, category_id, subject_id, status, published_at)
                             values ('To unpublish', $1, $2, 'published', now()) returning id`, [F.cat, F.subject])).rows[0].id
    await denied(ID.modFull, `select public.unpublish_resource($1, '')`, /reason/, [id])
    await as(ID.modFull, `select public.unpublish_resource($1, 'Copyright complaint')`, [id])
    assert.equal((await admin(`select status from public.resources where id = $1`, [id])).rows[0].status, 'unpublished')
    assert.equal((await as('anon', `select id from public.resources where id = $1`, [id])).rows.length, 0)
    assert.equal((await admin(`select note from public.moderation_logs where resource_id = $1`, [id])).rows[0].note, 'Copyright complaint')
    await denied(ID.modFull, `select public.unpublish_resource($1, 'again')`, /Only published/, [id])
    await changesNothing(ID.modFull, `update public.resources set title = 'Edited' where id = $1`, [id])
  })

  test('still cannot change roles, status, academic data or read the audit log', async () => {
    await denied(ID.modFull, `select public.set_user_role($1, 'owner')`, /Only the owner/, [ID.modFull])
    await denied(ID.modFull, `select public.set_user_status($1, 'suspended')`, /Only the owner/, [ID.alice])
    await denied(ID.modFull, `insert into public.universities (slug, name) values ('x', 'X')`, /row-level security/)
    assert.equal((await as(ID.modFull, `select * from public.audit_logs`)).rows.length, 0)
    assert.equal((await as(ID.modFull, `select * from public.downloads`)).rows.length, 0)
  })

  test('profiles of everyone are visible to staff (to see who submitted what)', async () => {
    assert.ok((await as(ID.modFull, `select id from public.profiles`)).rows.length >= 6)
  })
})

// =============================================================================
describe('owner', () => {
  test('sees everything, including drafts, all submissions, roles and profiles', async () => {
    const seen = ids(await as(ID.owner, `select id from public.resources`))
    assert.ok(seen.includes(F.draft) && seen.includes(F.pub) && seen.includes(F.unpub))
    assert.ok((await as(ID.owner, `select id from public.submissions`)).rows.length >= 2)
    assert.ok((await as(ID.owner, `select user_id from public.user_roles`)).rows.length >= 6)
    assert.ok((await as(ID.owner, `select id from public.resource_files`)).rows.length >= 4)
  })

  test('can add and change universities, programs, subjects and categories', async () => {
    const uni = (await as(ID.owner, `insert into public.universities (slug, name) values ('new-uni', 'Sample New University') returning id`)).rows[0].id
    await as(ID.owner, `update public.universities set status = 'archived' where id = $1`, [uni])
    await as(ID.owner, `insert into public.resource_categories (slug, name) values ('lab-reports', 'Lab Reports')`)
    await as(ID.owner, `insert into public.examination_types (slug, name) values ('mid-term', 'Mid-term')`)
  })

  test('can create and publish a resource', async () => {
    const result = await as(ID.owner, `insert into public.resources (title, category_id, subject_id, status, published_at, published_by, uploaded_by)
                                       values ('Owner upload', $1, $2, 'published', now(), $3, $3) returning id`, [F.cat, F.subject, ID.owner])
    assert.equal((await as('anon', `select id from public.resources where id = $1`, [result.rows[0].id])).rows.length, 1)
  })

  test('academic records can never be deleted from the API', async () => {
    await denied(ID.owner, `delete from public.universities`, /permission denied/)
    await denied(ID.owner, `delete from public.resources`, /permission denied/)
    await denied(ID.owner, `delete from public.subjects`, /permission denied/)
  })

  test('the audit log and download list are readable only by the owner, and are append-only', async () => {
    assert.ok((await as(ID.owner, `select id from public.audit_logs`)).rows.length > 0)
    assert.ok((await as(ID.owner, `select id from public.downloads`)).rows.length >= 1)
    await denied(ID.owner, `update public.audit_logs set action = 'tampered'`, /permission denied/)
    await denied(ID.owner, `delete from public.audit_logs`, /permission denied/)
    await denied(ID.owner, `update public.moderation_logs set note = 'tampered'`, /permission denied/)
    await denied(ID.owner, `insert into public.audit_logs (action, entity_type) values ('forged', 'x')`, /permission denied/)
  })

  test('can appoint a moderator with chosen permissions; the change is audited and the user is told', async () => {
    await as(ID.owner, `select public.set_user_role($1, 'moderator', $2)`, [ID.bob, ['review_reports', 'review_reports', 'unpublish_resources']])
    const row = (await admin(`select role, permissions, granted_by from public.user_roles where user_id = $1`, [ID.bob])).rows[0]
    assert.equal(row.role, 'moderator')
    assert.deepEqual(row.permissions, ['review_reports', 'unpublish_resources']) // de-duplicated
    assert.equal(row.granted_by, ID.owner)
    const audit = (await as(ID.owner,
      `select actor_id, details from public.audit_logs where entity_type = 'user_roles' and entity_id = $1 order by created_at desc limit 1`, [ID.bob])).rows[0]
    assert.equal(audit.actor_id, ID.owner)
    assert.equal(audit.details.role_from, 'student')
    assert.equal(audit.details.role_to, 'moderator')
    assert.ok((await as(ID.bob, `select 1 from public.notifications where type = 'role_change'`)).rows.length >= 1)
    // the new moderator's permissions work immediately, and only those
    assert.ok((await as(ID.bob, `select id from public.reports`)).rows.length >= 1)
    await denied(ID.bob, `select public.review_submission($1, 'reject', 'x')`, /do not have permission/, [F.subAlice])
  })

  test('permissions: unknown names are rejected; students and owners carry none', async () => {
    await denied(ID.owner, `select public.set_user_role($1, 'moderator', $2)`, /check constraint|violates/, [ID.bob, ['review_reports', 'delete_everything']])
    await denied(ID.owner, `select public.set_user_role($1, 'superhero')`, /Invalid role/, [ID.bob])
    await denied(ID.owner, `select public.set_user_role($1, 'student')`.replace('$1', `'${uuid()}'`), /User not found/)
    await as(ID.owner, `select public.set_user_role($1, 'student', $2)`, [ID.bob, ['review_reports']])
    assert.deepEqual((await admin(`select permissions from public.user_roles where user_id = $1`, [ID.bob])).rows[0].permissions, [])
  })

  test('the last owner cannot be demoted, but with a second owner it can', async () => {
    await denied(ID.owner, `select public.set_user_role($1, 'student')`, /last owner/, [ID.owner])
    await as(ID.owner, `select public.set_user_role($1, 'owner')`, [ID.modFull])
    await as(ID.owner, `select public.set_user_role($1, 'moderator', $2)`, [ID.modFull, ALL_PERMISSIONS]) // put things back
  })

  test('can suspend a student; a suspended student loses all write access, then can be restored', async () => {
    await as(ID.owner, `select public.set_user_status($1, 'suspended')`, [ID.alice])
    await denied(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id) values ($1, 'x', $2, $3)`,
      /row-level security/, [ID.alice, F.cat, F.subject])
    await denied(ID.alice, `update public.profiles set display_name = 'x' where id = $1`, /row-level security/, [ID.alice])
    assert.equal((await as(ID.alice, `select status from public.profiles`)).rows[0].status, 'suspended')
    await as(ID.owner, `select public.set_user_status($1, 'active')`, [ID.alice])
    await as(ID.alice, `insert into public.submissions (submitter_id, title, category_id, subject_id) values ($1, 'back again', $2, $3)`, [ID.alice, F.cat, F.subject])
  })

  test('an owner account cannot be suspended; a suspended moderator loses their powers', async () => {
    await denied(ID.owner, `select public.set_user_status($1, 'suspended')`, /cannot be suspended/, [ID.owner])
    await as(ID.owner, `select public.set_user_status($1, 'suspended')`, [ID.modFull])
    await denied(ID.modFull, `select public.unpublish_resource($1, 'x')`, /do not have permission/, [F.pub])
    assert.equal((await as(ID.modFull, `select id from public.reports`)).rows.length, 0)
    await as(ID.owner, `select public.set_user_status($1, 'active')`, [ID.modFull])
  })

  test('administrative changes to academic data are audited with the actor', async () => {
    const rows = (await as(ID.owner, `select action, details from public.audit_logs where entity_type = 'universities' and actor_id = $1`, [ID.owner])).rows
    assert.ok(rows.some((r) => r.action === 'insert'))
    assert.ok(rows.some((r) => r.action === 'update' && r.details.status_to === 'archived'))
  })
})

// =============================================================================
describe('data integrity (enforced by the database itself)', () => {
  test('a subject\'s period must belong to its program', async () => {
    await assert.rejects(admin(`insert into public.subjects (program_id, period_id, code, name) values ($1, $2, 'X1', 'Wrong period')`, [F.prog, F.period2]), /foreign key/)
  })

  test('a program\'s faculty must belong to the same university', async () => {
    await assert.rejects(admin(`insert into public.programs (university_id, faculty_id, slug, name) values ($1, $2, 'bad', 'Bad')`, [F.uni, F.fac2]), /foreign key/)
  })

  test('a resource\'s chapter must belong to its subject', async () => {
    const otherSubject = (await admin(`insert into public.subjects (program_id, period_id, code, name) values ($1, $2, 'S202', 'Other') returning id`, [F.prog, F.period])).rows[0].id
    await assert.rejects(admin(`insert into public.resources (title, category_id, subject_id, chapter_id) values ('x', $1, $2, $3)`, [F.cat, otherSubject, F.chapter]), /foreign key/)
  })

  test('records in use cannot be deleted (archive them instead)', async () => {
    await assert.rejects(admin(`delete from public.universities where id = $1`, [F.uni]), /foreign key|violates/)
    await assert.rejects(admin(`delete from public.subjects where id = $1`, [F.subject]), /foreign key|violates/)
    await assert.rejects(admin(`delete from public.resource_categories where id = $1`, [F.cat]), /foreign key|violates/)
  })

  test('a published resource must have a publication date', async () => {
    await assert.rejects(admin(`insert into public.resources (title, category_id, subject_id, status) values ('x', $1, $2, 'published')`, [F.cat, F.subject]), /check constraint/)
  })

  test('file rules: PDF only, at most 25 MB, known buckets, safe keys, one owner, one current file', async () => {
    const insert = (over) => {
      const v = { submission_id: F.subAlice, resource_id: null, bucket: 'freenotes-pending', key: `pending/t-${uuid()}.pdf`, mime: 'application/pdf', size: 1000, ...over }
      return admin(`insert into public.resource_files (submission_id, resource_id, bucket, storage_key, original_filename, mime_type, size_bytes, is_current)
                    values ($1, $2, $3, $4, 'f.pdf', $5, $6, false)`, [v.submission_id, v.resource_id, v.bucket, v.key, v.mime, v.size])
    }
    await insert({}) // a valid one works
    await insert({ size: 26214400 }) // exactly 25 MB is allowed
    await assert.rejects(insert({ size: 26214401 }), /check constraint/)
    await assert.rejects(insert({ size: 0 }), /check constraint/)
    await assert.rejects(insert({ mime: 'image/png' }), /check constraint/)
    await assert.rejects(insert({ bucket: 'some-other-bucket' }), /check constraint/)
    await assert.rejects(insert({ key: '../../etc/passwd' }), /check constraint/)
    await assert.rejects(insert({ key: '/absolute.pdf' }), /check constraint/)
    await assert.rejects(insert({ submission_id: null }), /check constraint/) // belongs to nobody
    await assert.rejects(insert({ resource_id: F.pub }), /check constraint/) // belongs to two things
    await assert.rejects(insert({ key: 'pending/alice.pdf' }), /duplicate key/) // object keys are unique: no overwriting
    await assert.rejects(
      admin(`insert into public.resource_files (submission_id, bucket, storage_key, original_filename, mime_type, size_bytes)
             values ($1, 'freenotes-pending', 'pending/second-current.pdf', 'f.pdf', 'application/pdf', 5)`, [F.subAlice]),
      /duplicate key/) // only one current file per submission
  })

  test('review states need a reason; role permissions only for moderators', async () => {
    const fresh = (await admin(`insert into public.submissions (submitter_id, title, category_id, subject_id)
                                 values ($1, 'No note yet', $2, $3) returning id`, [ID.alice, F.cat, F.subject])).rows[0].id
    await assert.rejects(admin(`update public.submissions set status = 'rejected' where id = $1`, [fresh]), /check constraint/)
    await assert.rejects(admin(`update public.submissions set status = 'changes_requested', review_note = '  ' where id = $1`, [fresh]), /check constraint/)
    await assert.rejects(admin(`update public.user_roles set permissions = $2 where user_id = $1`, [ID.alice, ['review_reports']]), /check constraint/)
  })

  test('slugs and lengths are validated', async () => {
    await assert.rejects(admin(`insert into public.universities (slug, name) values ('Bad Slug!', 'X')`), /check constraint/)
    await assert.rejects(admin(`insert into public.resources (title, category_id, subject_id) values ($1, $2, $3)`, ['x'.repeat(201), F.cat, F.subject]), /check constraint/)
    await assert.rejects(admin(`insert into public.resources (title, category_id, subject_id) values ('   ', $1, $2)`, [F.cat, F.subject]), /check constraint/)
  })

  test('a profile\'s program must belong to the chosen university', async () => {
    await assert.rejects(admin(`update public.profiles set university_id = $2, program_id = $3 where id = $1`, [ID.alice, F.uni, F.prog2]), /foreign key/)
    await admin(`update public.profiles set university_id = $2, program_id = $3 where id = $1`, [ID.alice, F.uni, F.prog])
  })
})

// =============================================================================
describe('abuse limits', () => {
  test('at most 10 submissions can wait for review at once', async () => {
    const carol = uuid()
    await admin(`insert into auth.users (id, email, email_confirmed_at) values ($1, 'carol@example.com', now())`, [carol])
    for (let i = 0; i < 10; i++) {
      await as(carol, `insert into public.submissions (submitter_id, title, category_id, subject_id) values ($1, $2, $3, $4)`, [carol, `n${i}`, F.cat, F.subject])
    }
    await denied(carol, `insert into public.submissions (submitter_id, title, category_id, subject_id) values ($1, 'one too many', $2, $3)`, /10 submissions waiting/, [carol, F.cat, F.subject])
  })

  test('at most 10 reports per hour', async () => {
    const dave = uuid()
    await admin(`insert into auth.users (id, email, email_confirmed_at) values ($1, 'dave@example.com', now())`, [dave])
    for (let i = 0; i < 10; i++) {
      const rid = (await admin(`insert into public.resources (title, category_id, subject_id, status, published_at) values ($1, $2, $3, 'published', now()) returning id`, [`r${i}`, F.cat, F.subject])).rows[0].id
      await as(dave, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, [dave, rid])
    }
    await denied(dave, `insert into public.reports (reporter_id, resource_id, reason) values ($1, $2, 'spam')`, /Too many reports/, [dave, F.pub])
  })
})
