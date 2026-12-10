-- PostgREST upsert (INSERT ... ON CONFLICT DO UPDATE) lists every payload column
-- in DO UPDATE SET, url included, so the role needs UPDATE on it. The value is the
-- conflict key and is unchanged on re-save.
grant update (url) on public.saved_posts to authenticated;
