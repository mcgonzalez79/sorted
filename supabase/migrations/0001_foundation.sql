-- Sorted · milestone 1 (Foundation)
-- Tables: profiles, items, habit_checks, badges.
-- Every table has row-level security: each person can only see and change their own rows.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.

-- ---------------------------------------------------------------------------
-- profiles: one row per account, created automatically when an account is added
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  xp integer not null default 0 check (xp >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- items: tasks (and, when is_habit is true, everyday habits)
-- ---------------------------------------------------------------------------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text check (char_length(description) <= 2000),
  due_date date,
  category text check (category in ('school', 'home', 'fun', 'me')),
  emoji text check (char_length(emoji) <= 16),
  is_habit boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_user_due_idx on public.items (user_id, due_date);

-- ---------------------------------------------------------------------------
-- habit_checks: one row per habit per day it was done (so each day starts fresh)
-- ---------------------------------------------------------------------------
create table if not exists public.habit_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  check_date date not null,
  created_at timestamptz not null default now(),
  unique (item_id, check_date)
);
create index if not exists habit_checks_user_date_idx on public.habit_checks (user_id, check_date);

-- ---------------------------------------------------------------------------
-- badges: one row per badge earned
-- ---------------------------------------------------------------------------
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  badge_key text not null check (char_length(badge_key) <= 60),
  earned_at timestamptz not null default now(),
  unique (user_id, badge_key)
);

-- ---------------------------------------------------------------------------
-- Keep updated_at current
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- A habit check must point at the same person's item
-- ---------------------------------------------------------------------------
create or replace function public.check_habit_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.items i where i.id = new.item_id and i.user_id = new.user_id
  ) then
    raise exception 'habit check must belong to the owner of the item'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists habit_checks_owner on public.habit_checks;
create trigger habit_checks_owner before insert or update on public.habit_checks
  for each row execute function public.check_habit_owner();

-- ---------------------------------------------------------------------------
-- Create a profile automatically for each new account.
-- The display name is the part of the email before the @, capitalized;
-- change it in Table Editor > profiles.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, initcap(split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for accounts that already exist (the kids' accounts were made before this ran)
insert into public.profiles (id, display_name)
select u.id, initcap(split_part(u.email, '@', 1))
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row-level security: own rows only
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.habit_checks enable row level security;
alter table public.badges enable row level security;

-- profiles: read and edit your own (created by the trigger above, never deleted from the app)
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- items, habit_checks, badges: full control of your own rows
do $$
declare
  t text;
begin
  foreach t in array array['items', 'habit_checks', 'badges'] loop
    execute format('drop policy if exists "%1$s: read own" on public.%1$I', t);
    execute format('create policy "%1$s: read own" on public.%1$I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('drop policy if exists "%1$s: add own" on public.%1$I', t);
    execute format('create policy "%1$s: add own" on public.%1$I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('drop policy if exists "%1$s: update own" on public.%1$I', t);
    execute format('create policy "%1$s: update own" on public.%1$I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('drop policy if exists "%1$s: delete own" on public.%1$I', t);
    execute format('create policy "%1$s: delete own" on public.%1$I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

-- Logged-out visitors get nothing at all
revoke all on public.profiles, public.items, public.habit_checks, public.badges from anon;

-- From the app, a profile's name and theme can change, but not its XP
-- (XP gets awarded by the server in milestone 6)
revoke update on public.profiles from authenticated;
grant update (display_name, theme) on public.profiles to authenticated;
