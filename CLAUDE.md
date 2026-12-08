# CLAUDE.md — Ajaia Assessment: "Ajaia Docs" (mini collaborative editor)

> Read this whole file before doing anything. Then follow PLAN.md one step at a time.
> The user is **Rehan**, a student. Explain each step simply, keep code readable, and
> make sure he understands it — he must explain it himself in a walkthrough video.

## 0. Context
- This is a **timed hiring assessment** for Ajaia (Full Stack Product Engineer). Budget: **4–6 hours total**.
- Graded on: product judgment, full-stack execution (frontend + backend + persistence + access logic),
  editor quality, file upload, sharing, a **live deployment**, code clarity, tests, written notes,
  and **mature AI use** (AI helps; Rehan makes the decisions).
- A focused, working, well-explained slice beats many half-built features.

## 1. Stack (decided — do not change without asking)
| Part | Choice | Why |
|---|---|---|
| Frontend | React + Vite + TypeScript | Fast setup, Rehan knows React |
| Editor | **TipTap** (StarterKit + Underline) | Bold/italic/underline/headings/lists out of the box |
| Backend / DB | **Supabase** (Postgres + Auth + Row Level Security) | Real backend + access rules with little server code; free |
| Auth | Supabase email+password, **3 seeded users** | Lets reviewers test sharing between accounts |
| Routing | react-router-dom | Doc list ↔ editor pages |
| Tests | **Vitest** (+ a Supabase integration test for access rules) | At least one meaningful automated test |
| Deploy | **Vercel** (frontend) + Supabase cloud (free tier) | Free for reviewers; nothing to pay |

## 2. Scope
### MUST (core)
1. **Documents:** create, rename, edit in browser, auto-save (debounced ~1 s) + "Saved/Saving…" indicator, reopen.
   Formatting: bold, italic, underline, H1/H2, bullet + numbered lists. Content stored as **TipTap JSON** (jsonb).
2. **File upload:** upload **.txt or .md** (max 1 MB) → creates a **new editable document** (title = file name).
   .md converted to rich text (headings/lists/bold) via a small markdown→HTML step (e.g. `marked`), .txt as paragraphs.
   UI text must say: "Supported: .txt, .md (max 1 MB)". Reject other types with a clear error.
3. **Sharing:** every doc has an `owner_id`. Owner can share by **email** of another user (role: `editor`).
   Owner can see and remove shares. Dashboard has **"My documents"** and **"Shared with me"** sections,
   and the editor shows an "Owner: … / Shared with you" badge.
4. **Persistence:** everything in Supabase Postgres; survives refresh and works across browsers/accounts.
5. **Quality:** input validation (empty title, file type/size, unknown email, sharing with yourself),
   friendly error messages, loading states, ≥1 meaningful test, README, deployed URL.

### SKIP (write these in README as deliberate cuts)
Real-time co-editing, comments/suggestions, version history, .docx import, viewer-only roles,
password reset, mobile polish. Only do ONE optional stretch (e.g. **Export to Markdown**) if core is done and deployed.

## 3. Data model (Supabase SQL — `supabase/schema.sql`)
```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique not null,
  display_name text
);
create table documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  title text not null default 'Untitled document' check (char_length(title) between 1 and 200),
  content jsonb not null default '{"type":"doc","content":[]}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table document_shares (
  document_id uuid references documents(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null default 'editor' check (role in ('editor')),
  created_at timestamptz default now(),
  primary key (document_id, user_id)
);
```
- Trigger: on new auth user → insert into `profiles`.
- Trigger: on documents update → set `updated_at = now()`.

## 4. Access rules (Row Level Security) — the "backend access logic"
Enable RLS on all three tables.
- **documents SELECT / UPDATE:** `owner_id = auth.uid()` OR exists a row in `document_shares` for (id, auth.uid()).
- **documents INSERT:** `owner_id = auth.uid()`. **DELETE:** owner only.
- **document_shares SELECT:** owner of the document OR the shared user. **INSERT / DELETE:** owner of the document only.
- **profiles SELECT:** any logged-in user (needed to look up a user by email for sharing).
- Watch for **RLS recursion** between documents ↔ document_shares; if it happens, use a
  `security definer` helper function `is_doc_owner(doc_id)` / `has_doc_access(doc_id)`.
- Never trust the client: sharing and ownership must be enforced by these policies, not only by hiding buttons.

## 5. Folder structure
```
ajaia-docs/
  CLAUDE.md  PLAN.md  README.md  ARCHITECTURE.md  AI_WORKFLOW.md  SUBMISSION.md  video.txt
  supabase/schema.sql  supabase/policies.sql  supabase/seed.md
  src/
    lib/supabase.ts          # client from VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
    lib/docs.ts              # all DB calls (list, create, rename, save, share, unshare)
    lib/importFile.ts        # .txt/.md → TipTap-ready HTML, with validation
    pages/Login.tsx  pages/Dashboard.tsx  pages/Editor.tsx
    components/Toolbar.tsx  components/ShareDialog.tsx  components/UploadButton.tsx
  tests/
    importFile.test.ts       # unit: .md headings/lists convert; bad type/size rejected
    access.test.ts           # integration: Bob cannot read Alice's doc until shared, then can
```

## 6. Seeded test users (put in README)
- alice@ajaia-demo.test / password: `Demo-pass-123`
- bob@ajaia-demo.test / password: `Demo-pass-123`
- carol@ajaia-demo.test / password: `Demo-pass-123`
(Create in Supabase dashboard → Authentication → Users, "auto-confirm". Seed 1–2 sample docs for Alice, one shared with Bob.)

## 7. Rules for Claude Code
- Work in the order of PLAN.md. After each step: run it, show Rehan how to check it, then tick it in PLAN.md.
- Keep components small and readable; no unnecessary libraries.
- **Secrets:** only the Supabase **anon** key goes in the frontend (`.env.local`, never committed). Never put the
  service-role key in the frontend or in git. Add `.env*` to `.gitignore`; provide `.env.example`.
- Commit after each working step with a clear message.
- **Deploy by the end of step 4** (not at the end) so deployment problems surface early.
- Keep a running log in `AI_WORKFLOW.md` notes section: what AI suggested, what Rehan accepted/changed/rejected, and how it was verified.
- Watch the clock: if a step overruns by >30 min, cut scope and note it in README instead of pushing on.
