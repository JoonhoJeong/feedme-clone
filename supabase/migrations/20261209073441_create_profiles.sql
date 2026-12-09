-- Profiles: one row per Auth user, owner-only access.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Copied once from the Auth user when the profile is created; never synced afterwards.
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Explicit least-privilege grants: the Data API roles may read their own row
-- and change only display_name. Rows are created by the trigger below and
-- removed by the cascade from auth.users, so no INSERT/DELETE for clients.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create the profile when an Auth user is created.
-- created_at and updated_at both use the transaction's now(), so they match.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

-- Trigger functions are not meant to be called through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Move updated_at forward on every update and keep created_at fixed.
create function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_at = old.created_at;
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

-- Auth users that existed before this migration get a profile too.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;
