# Sample data (Phase 2 only)

Everything in this folder is **placeholder data** that lets the public website be built and tested before the
backend exists (Phase 3). It is NOT real and must never be shown as real:

- Every name starts with "Sample", and every record carries `isSample: true`.
- The site shows a "Preview mode" banner and a "Sample" badge on cards while this data is in use.
- All resources point at one clearly labelled sample PDF (`public/samples/sample-document.pdf`).
- Some resources are `pending`, `draft` or `archived` on purpose, to prove the public site only ever shows
  `published` ones.

**Phase 3 replaces this folder.** Pages never import it directly. They call `src/services/catalog`, which will switch
to the Supabase database, and this folder (plus `sampleProvider.js`) can then be deleted.
