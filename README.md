# Ajaia Docs

A small collaborative document editor. You can create and format documents, import `.txt`/`.md` files, and share documents with other users by email. Built for the Ajaia Full Stack Product Engineer assessment.

**Live URL:** _TODO: add Vercel URL_

## Test accounts
| Email | Password |
|---|---|
| alice@ajaia-demo.test | Demo-pass-123 |
| bob@ajaia-demo.test | Demo-pass-123 |
| carol@ajaia-demo.test | Demo-pass-123 |

Suggested check: log in as Alice, open "Team plan (shared with Bob)" and click **Share**. Then log in as Bob in a private window; it appears under **Shared with me**. Carol gets a "No access" page for the same URL.

## Features
- **Documents:** create, rename (1–200 chars, not empty), and edit. Formatting covers bold, italic, underline, H1/H2, and bullet and numbered lists. Auto-save runs 1 s after typing stops and shows a *Saving… / Saved / Error saving* indicator. Content is stored as TipTap JSON.
- **File import:** supports `.txt` and `.md` files up to 1 MB. Each import creates a new editable document titled with the file name. Markdown headings, lists and bold are converted to rich text; plain text becomes paragraphs. Other file types, files over 1 MB and empty files are rejected with a clear error.
- **Sharing:** the owner shares by email with the `editor` role, and can see and remove shares. The dashboard has *My documents* and *Shared with me* sections. The editor shows an "Owned by you" or "Shared with you by …" badge.
- **Access control:** enforced in Postgres with Row Level Security, not just by hiding buttons (see [ARCHITECTURE.md](ARCHITECTURE.md)).

## Local setup
1. `npm install`
2. Create a free Supabase project.
   - In the SQL editor, run `supabase/schema.sql`, then `supabase/policies.sql`.
   - Create the users and sample docs as described in `supabase/seed.md`.
3. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the anon key only).
4. `npm run dev`

## Tests
`npm test` runs Vitest:
- `tests/importFile.test.ts` (unit): markdown headings/lists/bold convert correctly; `.txt` text is escaped and split into paragraphs; `.pdf`, files over 1 MB and empty files are rejected.
- `tests/access.test.ts` (integration, against the real Supabase project using `.env.local` and the seeded users):
  - Bob can't read Alice's doc until she shares it.
  - After sharing, Bob can read and edit it; Carol still can't read it.
  - Bob can't take ownership or re-share.
  - Removing the share revokes Bob's access.
  - This test is skipped if the env vars are missing.

## What works / what's incomplete
- **Works:** everything listed under Features. 11 automated tests pass.
- **Deliberately cut:** real-time co-editing, comments/suggestions, version history, `.docx` import, viewer-only roles, password reset, sign-up and mobile polish.
- **Known limits:**
  - If two people edit the same doc at once, the last save wins.
  - Rename on the dashboard uses a simple browser prompt.
  - There is no delete-document button (the database already allows owner-only delete).

## Next 2–4 hours
1. Real-time co-editing with Supabase Realtime + Yjs, to fix "last save wins".
2. A viewer (read-only) role, enforced in the RLS update policy.
3. Delete documents, plus Export to Markdown.
4. `.docx` import (e.g. with mammoth).
