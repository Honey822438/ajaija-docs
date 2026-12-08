# Architecture

## Stack
- **React + Vite + TypeScript** for the frontend.
- **TipTap** (StarterKit, which includes Underline in v3) as the editor.
- **Supabase** for Postgres, auth and Row Level Security.
- **Vercel** for hosting.

Why Supabase + RLS: it gives a real database, auth and server-side access rules with almost no custom server code. The only backend logic is SQL (`supabase/*.sql`), which is easy to review.

## Data model
- `profiles(id, email, display_name)`: one row per auth user. A trigger creates it on signup.
- `documents(id, owner_id, title, content jsonb, created_at, updated_at)`
  - The title must be 1–200 chars, enforced by a DB check constraint.
  - `content` holds TipTap JSON.
  - A trigger updates `updated_at`.
- `document_shares(document_id, user_id, role='editor')`: the primary key on the pair stops duplicate shares.

## How access is enforced
The browser uses only the public anon key. Every query runs as the logged-in user, and Postgres RLS decides which rows they can touch:

| Table | Read | Write |
|---|---|---|
| documents | owner, or shared user | insert: as yourself · update: owner or shared user · delete: owner only |
| document_shares | owner of doc, or the shared user | insert/delete: owner of doc only (and not with yourself) |
| profiles | any logged-in user (needed to look up by email) | via trigger only |

- **Recursion:** the documents policies need to look at shares, and the shares policies need to look at documents. Two `security definer` helpers, `is_doc_owner` and `has_doc_access`, break that loop.
- **Ownership is locked:** a trigger blocks changes to `owner_id`, so an editor can't take over a document.
- **The UI just reflects the rules.** "Share" is only shown to owners, and a doc you can't access shows "No access", because the query returns no row. `tests/access.test.ts` proves the rules hold against the live database.

## Frontend structure
- `src/lib/docs.ts`: all database calls.
- `src/lib/importFile.ts`: pure file validation and conversion to HTML, so it can be unit-tested.
- `src/pages/`: Login, Dashboard, Editor.
- `src/components/`: Toolbar, ShareDialog, UploadButton.

Saving: on each change, the editor restarts a 1 s timer, then writes `editor.getJSON()` to `documents.content`.

## Deliberate scope cuts
Real-time co-editing, comments, version history, `.docx` import, viewer roles, password reset and mobile polish. The focus was a working, well-protected core.
