# PLAN.md — Ajaia Docs (target ~5 hours)

Tick each box only after it works. Note the time you finish each step.
Start time: ______

## Step 0 — Accounts & setup (20 min)
- [x] Create a free **Supabase** project. Copy Project URL + anon key.
- [x] Create a free **Vercel** account (log in with GitHub).
- [x] New GitHub repo `ajaia-docs`. `npm create vite@latest` (React + TypeScript).
- [x] Install: `@supabase/supabase-js @tiptap/react @tiptap/starter-kit @tiptap/extension-underline react-router-dom marked`
      and dev: `vitest`.
- [x] `.env.local` with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; `.env.example`; `.gitignore` has `.env*`.
- [x] Check: `npm run dev` shows the starter page.

## Step 1 — Database + access rules (40 min)
- [ ] Run `supabase/schema.sql` in the Supabase SQL editor (profiles, documents, document_shares, triggers).
- [ ] Run `supabase/policies.sql` (RLS on all tables, rules from CLAUDE.md §4).
- [ ] Create users Alice, Bob, Carol (auto-confirm). Check `profiles` has 3 rows.
- [ ] Check in SQL editor / quick script: as Bob, Alice's doc is NOT visible.

## Step 2 — Login + dashboard (40 min)
- [ ] Login page (email + password) with error message on wrong password; logout button.
- [ ] Dashboard: **"My documents"** and **"Shared with me"** lists (title, updated time, owner email for shared).
- [ ] "New document" button → creates doc → opens editor.
- [ ] Rename (inline or dialog) with validation (1–200 chars, not empty).
- [ ] Check: create 2 docs as Alice, refresh — still there.

## Step 3 — Editor (60 min)
- [ ] TipTap editor page `/doc/:id` loads content JSON.
- [ ] Toolbar: Bold, Italic, Underline, H1, H2, Bullet list, Numbered list (active state highlighted).
- [ ] Auto-save 1 s after typing stops + "Saving… / Saved / Error saving" indicator.
- [ ] Editable title at the top.
- [ ] Badge: "Owned by you" or "Shared with you by alice@…".
- [ ] Check: format text, refresh, formatting is preserved.

## Step 4 — DEPLOY EARLY (30 min)
- [ ] Push to GitHub, import into Vercel, add the two env vars.
- [ ] Add `vercel.json` rewrite so `/doc/:id` routes work on refresh.
- [ ] In Supabase Auth settings, add the Vercel URL as Site URL.
- [ ] Check on the live URL: login as Alice, create and edit a doc.

## Step 5 — Sharing (45 min)
- [ ] Share dialog (owner only): enter email → find profile → insert share. Errors: unknown email, yourself, already shared.
- [ ] List current shares with "Remove" button.
- [ ] Check in two browsers: Alice shares with Bob → Bob sees it under "Shared with me" and can edit; Carol cannot open the URL (friendly "no access" page).

## Step 6 — File upload (30 min)
- [ ] "Import file" button on dashboard: accepts `.txt,.md`, max 1 MB; label shows "Supported: .txt, .md (max 1 MB)".
- [ ] `.md` → HTML (marked) → new doc; `.txt` → paragraphs → new doc; title = file name.
- [ ] Clear error for wrong type / too big / empty file.
- [ ] Check: import a .md with headings and a list — formatting appears.

## Step 7 — Tests + error handling (30 min)
- [ ] `tests/importFile.test.ts`: md heading/list conversion; rejects .pdf and >1 MB.
- [ ] `tests/access.test.ts`: as Bob, Alice's doc not readable → Alice shares → Bob can read → Carol still cannot.
      (Runs against the Supabase project using the test users; document how to run in README.)
- [ ] `npm test` passes. Basic loading/error states everywhere.

## Step 8 — Docs, video, submission (45 min)
- [ ] **README.md**: what it is, live URL, test accounts, local setup (env vars, SQL files), how to run tests,
      supported file types, what works / what's incomplete / next 2–4 hours.
- [ ] **ARCHITECTURE.md** (1 page): stack + why Supabase/RLS, data model, how access is enforced, deliberate scope cuts.
- [ ] **AI_WORKFLOW.md**: tools used (Claude, Claude Code), where AI sped things up, **what you changed or rejected
      and why** (real examples from your notes), how you verified (manual 2-browser test, automated tests, RLS checks).
- [ ] Record **3–5 min Loom**: main flow → sharing in 2 browsers → file import → what you cut → key decisions → AI use.
      Put the link in `video.txt`.
- [ ] **SUBMISSION.md**: list every file/link included.
- [ ] Google Drive folder: zip of source (no `node_modules`, no `.env`), all .md files, video.txt, screenshots.
      Set sharing to "Anyone with the link can view". Reply to Ajaia's email with the folder link + live URL + test accounts.

## Optional stretch (only if everything above is done and deployed)
- [ ] Export current document to Markdown (download .md).

## If time runs out, cut in this order
Stretch → share removal UI → .md formatting (keep .txt only) → second test file.
**Never cut:** working editor + save, sharing between accounts, live URL, README, AI note, video.
