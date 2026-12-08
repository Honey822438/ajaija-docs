-- Ajaia Docs: Row Level Security. Run after schema.sql.
-- The database itself decides who can see/edit what; the UI is never trusted.

alter table profiles enable row level security;
alter table documents enable row level security;
alter table document_shares enable row level security;

-- Helper functions run as "security definer" (bypassing RLS inside them).
-- This avoids infinite recursion: documents policies check shares, and
-- shares policies check documents.
create function is_doc_owner(doc_id uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from documents where id = doc_id and owner_id = auth.uid());
$$;

create function has_doc_access(doc_id uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select is_doc_owner(doc_id)
      or exists (select 1 from document_shares where document_id = doc_id and user_id = auth.uid());
$$;

-- profiles: any logged-in user can read (needed to share by email).
create policy "profiles readable by logged-in users" on profiles
  for select to authenticated using (true);

-- documents
create policy "read own or shared docs" on documents
  for select to authenticated using (owner_id = auth.uid() or has_doc_access(id));
create policy "update own or shared docs" on documents
  for update to authenticated
  using (owner_id = auth.uid() or has_doc_access(id))
  with check (owner_id = auth.uid() or has_doc_access(id));
-- Note: "owner_id = auth.uid()" is checked directly on the row because the helper
-- function cannot see a row inserted in the same statement (insert ... returning).
create policy "create docs as yourself" on documents
  for insert to authenticated with check (owner_id = auth.uid());
create policy "only owner deletes" on documents
  for delete to authenticated using (owner_id = auth.uid());

-- Editors must not be able to steal ownership by changing owner_id.
create function prevent_owner_change() returns trigger language plpgsql as $$
begin
  if new.owner_id <> old.owner_id then
    raise exception 'owner_id cannot be changed';
  end if;
  return new;
end $$;
create trigger documents_owner_locked
  before update on documents
  for each row execute function prevent_owner_change();

-- document_shares
create policy "owner or shared user sees share" on document_shares
  for select to authenticated using (is_doc_owner(document_id) or user_id = auth.uid());
create policy "only owner shares" on document_shares
  for insert to authenticated with check (is_doc_owner(document_id) and user_id <> auth.uid());
create policy "only owner unshares" on document_shares
  for delete to authenticated using (is_doc_owner(document_id));
