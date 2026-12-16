-- Anchor Tasks: Full Hosted Setup Migration
-- 1. Remove old 3-anchor limit (unlimited Memory Anchors in Anchor)
drop trigger if exists enforce_max_three_anchors on public.tasks;
drop function if exists public.check_max_three_anchors();

-- 2. Extend profiles table to match every setting in the Anchor app
alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists nickname text,
  add column if not exists avatar_url text,
  add column if not exists bio text,
  add column if not exists chime_sound text not null default 'soft_bell',
  add column if not exists default_focus_minutes integer not null default 25,
  add column if not exists default_clock_style text not null default 'digital',
  add column if not exists default_view text not null default 'calendar',
  add column if not exists default_calendar_grain text not null default 'month',
  add column if not exists show_completed_ledger boolean not null default false,
  add column if not exists font_family text not null default 'anchor',
  add column if not exists font_scale text not null default 'normal',
  add column if not exists time_format text not null default '12h';

-- 3. Storage bucket for user profile avatars (folder scoped to auth.uid())
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_upload_own" on storage.objects;
create policy "avatars_upload_own"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- 4. Enable Realtime sync for tasks and profiles
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end $$;
