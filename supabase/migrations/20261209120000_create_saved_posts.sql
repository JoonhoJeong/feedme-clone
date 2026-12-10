-- Saved posts: converted posts a signed-in user chose to keep. Owner-only access.

create table public.saved_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null default '',
  author text not null default '',
  markdown text not null,
  -- Moves forward every time the same URL is saved again (see trigger below).
  saved_at timestamptz not null default now(),
  -- One saved post per user and URL; saving again updates the existing row.
  unique (user_id, url)
);

create index saved_posts_user_saved_at_idx on public.saved_posts (user_id, saved_at desc);

alter table public.saved_posts enable row level security;

-- Least privilege: clients read their own rows, create them, refresh the
-- converted fields on re-save, and delete them. user_id comes from auth.uid().
revoke all on public.saved_posts from anon, authenticated;
grant select on public.saved_posts to authenticated;
grant insert (url, title, author, markdown) on public.saved_posts to authenticated;
grant update (title, author, markdown) on public.saved_posts to authenticated;
grant delete on public.saved_posts to authenticated;

create policy "saved_posts_select_own"
  on public.saved_posts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_posts_insert_own"
  on public.saved_posts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_posts_update_own"
  on public.saved_posts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saved_posts_delete_own"
  on public.saved_posts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Re-saving the same URL is an upsert, which runs as an update: bump saved_at.
create function public.set_saved_post_saved_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.saved_at = now();
  return new;
end;
$$;

create trigger saved_posts_set_saved_at
  before update on public.saved_posts
  for each row execute function public.set_saved_post_saved_at();
