create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  preferred_theme text not null default 'light' check (preferred_theme in ('light', 'dark')),
  capture_mode text not null default 'quick' check (capture_mode in ('quick', 'structured')),
  chime_enabled boolean not null default true,
  last_morning_reset_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile when user signs up via Email or Google OAuth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Tasks
create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  context_cue text,
  notes text,
  status text not null default 'todo' check (status in ('inbox', 'todo', 'in_progress', 'done', 'dropped')),
  zone text not null default 'morning' check (zone in ('morning', 'afternoon', 'waiting', 'radar')),
  is_anchor boolean not null default false,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  project_tag text,
  scheduled_date date,
  scheduled_start timestamptz,
  duration_minutes integer not null default 30,
  remind_at timestamptz,
  reminded boolean not null default false,
  last_triaged_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_status_date_idx
  on public.tasks (user_id, status, scheduled_date);

create index if not exists tasks_user_anchor_idx
  on public.tasks (user_id, is_anchor)
  where is_anchor = true;

alter table public.tasks enable row level security;

create policy "tasks_all_own"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enforce max 3 active anchors per user
create or replace function public.check_max_three_anchors()
returns trigger as $$
declare
  active_anchors integer;
begin
  if new.is_anchor = true and new.status not in ('done', 'dropped') then
    select count(*) into active_anchors
    from public.tasks
    where user_id = new.user_id
      and is_anchor = true
      and status not in ('done', 'dropped')
      and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

    if active_anchors >= 3 then
      raise exception 'Maximum 3 active anchor tasks allowed';
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists enforce_max_three_anchors on public.tasks;
create trigger enforce_max_three_anchors
  before insert or update on public.tasks
  for each row execute procedure public.check_max_three_anchors();

-- Auto-update updated_at timestamp
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
  before update on public.tasks
  for each row execute procedure public.touch_updated_at();

-- 3. Focus Sessions
create table if not exists public.focus_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  task_id uuid references public.tasks on delete set null,
  duration_minutes integer not null default 25,
  completed boolean not null default false,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

alter table public.focus_sessions enable row level security;

create policy "focus_sessions_all_own"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
