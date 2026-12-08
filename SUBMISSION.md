# Submission: Ajaia Docs

- **Live app:** https://ajaia-docs-three-smoky.vercel.app
- **Test accounts:** see README.md (alice / bob / carol @ajaia-demo.test, password `Demo-pass-123`)
- **Walkthrough video:** see `video.txt`

## Status
- All core features are done and hand-tested on the live site: editor, auto-save, `.txt`/`.md` import, sharing between accounts, and access control.
- One stretch feature is done: Export to Markdown.
- Deliberate cuts and next steps are listed in README.md.

## Included
- `README.md`: setup, test accounts, features, tests, what's incomplete and next steps
- `ARCHITECTURE.md`: stack, data model, access enforcement and scope cuts
- `AI_WORKFLOW.md`: how AI was used, and what was changed or rejected
- `supabase/schema.sql`, `supabase/policies.sql`, `supabase/seed.md`: the database and access rules
- `src/`: the React app
- `tests/`: unit tests for import and export, plus the RLS integration test. All 12 pass with `npm test`.
- `video.txt`: walkthrough video link
- `ajaia-docs-submission.zip`: the source code (no `node_modules`, build output, `.git` or `.env` files)
- Screenshots (in the Drive folder)
