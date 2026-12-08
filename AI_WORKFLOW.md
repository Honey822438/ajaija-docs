# AI Workflow

## Tools
- **Claude:** used to plan the scope and write `CLAUDE.md` and `PLAN.md`.
- **Claude Code** (in VS Code): followed `PLAN.md` step by step to scaffold the app, write the SQL, components and tests, and run builds and tests.

## Where AI sped things up
- Boilerplate: the Vite scaffold, the Supabase client and the TipTap toolbar wiring.
- The first draft of the RLS policies, including the `security definer` helpers that avoid recursion.
- Test scaffolding, especially the multi-user RLS integration test.

## What I changed or rejected, and why
- **RLS insert bug.** The AI's first SELECT policy only called the `has_doc_access()` helper. My manual test ("New document") failed with *"new row violates row-level security policy"*. The cause: the helper can't see a row inserted in the same statement, which `insert … returning` needs. I changed the policy to check `owner_id = auth.uid()` directly first.
- **Underline extension.** `CLAUDE.md` listed `@tiptap/extension-underline`, but TipTap v3's StarterKit already includes it. I removed the extra package to avoid registering the extension twice.
- **Owner-lock trigger (accepted).** The AI pointed out that the "editors can update" policy would also let an editor change `owner_id`. I accepted adding a trigger to block that, and the integration test checks it.
- **Pace.** I asked the AI to stop pausing for confirmation and finish the remaining steps. I then reviewed the result and checked it with the tests and a manual two-browser run.

## How it was verified
- **Manual:** logged in as Alice and created and renamed docs, refreshing to confirm they persist.
- **SQL check:** impersonated Bob in the SQL editor; Alice's doc returned 0 rows.
- **Automated:** `npm test` gives 11 passing tests, including the RLS integration test against the live Supabase project (Bob before/after sharing, Carol, ownership theft, revoke).
- **Build:** `tsc` and `vite build` both pass.

## Notes log (running)
| Step | AI suggested | My decision | How verified |
|---|---|---|---|
| 1 | Owner-lock trigger on `documents.owner_id` | Accepted | `access.test.ts`: Bob can't change owner |
| 2 | SELECT policy using only the `has_doc_access(id)` helper | Rejected after a manual test failed; changed it to check `owner_id = auth.uid()` first | Created a doc as Alice, refreshed |
| 3 | Install `@tiptap/extension-underline` (from plan) | Removed: already in StarterKit v3 | Underline button works; build passes |
| UI | Plain, minimal styling | Rejected as too simple; asked for a polished UI (split login, doc cards, icon toolbar, paper editor, share modal) | Headless-browser screenshots of every screen; no console errors |
| UI | Load doc content with `setContent` | Screenshot review showed Undo active on load (would wipe the doc). Fixed by loading without adding to undo history | Automated browser check: Undo disabled after load |
