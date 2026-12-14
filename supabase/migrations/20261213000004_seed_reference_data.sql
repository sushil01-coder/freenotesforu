-- =============================================================================
-- FreeNotesforU, Phase 3, migration 4 of 4: starting reference data
--
-- Only the lists the specification fixes at launch: the six resource categories and the examination types.
-- NO universities, programs, subjects or resources are created here. The owner adds real academic content from
-- the admin portal (Phase 4), so nothing in the database is made up.
--
-- Safe to run more than once: existing rows are left untouched.
-- =============================================================================

insert into public.resource_categories (slug, name, description, is_exam, sort_order) values
  ('study-notes',             'Study Notes',             'Chapter notes and study material.',        false, 10),
  ('previous-year-questions', 'Previous Year Questions', 'Past examination papers.',                 true,  20),
  ('model-questions',         'Model Questions',         'Model question sets for practice.',        true,  30),
  ('assignments',             'Assignments',             'Assignments and coursework.',              false, 40),
  ('practical-materials',     'Practical Materials',     'Lab sheets and practical guides.',         false, 50),
  ('reference-materials',     'Reference Materials',     'Reference sheets and supporting material.', false, 60)
on conflict (slug) do nothing;

insert into public.examination_types (slug, name, sort_order) values
  ('regular',       'Regular',       10),
  ('back',          'Back',          20),
  ('model',         'Model',         30),
  ('supplementary', 'Supplementary', 40)
on conflict (slug) do nothing;
