# AI Workflow

## Notes log (running)
| Step | AI suggested | Rehan's decision | How verified |
|---|---|---|---|
| 2 | Documents SELECT policy using only `has_doc_access(id)` helper | Bug found by Rehan in manual test: "New document" failed with RLS error. Changed policy to check `owner_id = auth.uid()` directly first (helper can't see a row inserted in the same statement). | Manual: created doc as Alice, refreshed, still listed |
