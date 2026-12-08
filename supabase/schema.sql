-- Ajaia Docs: tables + triggers. Run this first in the Supabase SQL editor.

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

-- When a new auth user signs up, create their profile row.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Backfill: users created BEFORE this trigger existed also get a profile (safe to re-run).
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Keep updated_at fresh on every document update.
create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger documents_updated_at
  before update on documents
  for each row execute function set_updated_at();
