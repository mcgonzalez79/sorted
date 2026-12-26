-- Sorted · 0005 · badges, color themes and avatar items (milestone 8)
-- Run in the Supabase SQL Editor after 0004_xp.sql. Safe to re-run.
--
-- The database hands out badges, the same way it hands out XP, so the app can't.
-- Everything is counted from xp_events, so what was done before this ran counts too.
-- A badge is kept for good, even if a tick is taken back later.

-- ---------------------------------------------------------------------------
-- Only the database adds badges. The app reads its own ("badges: read own" stays).
-- ---------------------------------------------------------------------------
revoke insert, update, delete, truncate on public.badges from anon, authenticated;
drop policy if exists "badges: add own" on public.badges;
drop policy if exists "badges: update own" on public.badges;
drop policy if exists "badges: delete own" on public.badges;

-- ---------------------------------------------------------------------------
-- Remember a finished task's category with its XP, so a School task still counts
-- toward Homework hero after it's deleted.
-- ---------------------------------------------------------------------------
alter table public.xp_events add column if not exists category text;

create or replace function public.xp_event_category()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.key like 'task:%' then
    select i.category into new.category from public.items i
    where i.id = substr(new.key, 6)::uuid and i.user_id = new.user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists xp_events_category on public.xp_events;
create trigger xp_events_category before insert on public.xp_events
  for each row execute function public.xp_event_category();

update public.xp_events e set category = i.category
from public.items i
where e.key = 'task:' || i.id and e.user_id = i.user_id and e.category is distinct from i.category;

-- ---------------------------------------------------------------------------
-- badge_progress: how far along each badge is. The names are in src/lib/badges.js.
-- Early bird goes by New York time, 4 to 8 in the morning. Level 5 starts at 700 XP (levels.js).
-- security_invoker keeps row-level security on: each person sees only their own.
-- ---------------------------------------------------------------------------
create or replace view public.badge_progress with (security_invoker = true) as
  select c.user_id, b.badge_key, b.have, b.need
  from (
    select p.id as user_id, p.xp,
      count(*) filter (where e.key like 'task:%') as tasks,
      count(*) filter (where e.key like 'task:%' and e.category = 'school') as school,
      count(distinct right(e.key, 10)) filter (where e.key like 'habit:%') as habit_days,
      count(*) filter (where e.key like 'day:%') as full_days,
      count(distinct (e.created_at at time zone 'America/New_York')::date) filter (
        where extract(hour from e.created_at at time zone 'America/New_York') between 4 and 7
      ) as early_days
    from public.profiles p
    left join public.xp_events e on e.user_id = p.id
    group by p.id
  ) c
  cross join lateral (values
    ('tasks-10', c.tasks::integer, 10),
    ('school-10', c.school::integer, 10),
    ('habits-7', c.habit_days::integer, 7),
    ('early-3', c.early_days::integer, 3),
    ('sweep-7', c.full_days::integer, 7),
    ('level-5', c.xp, 700),
    ('habits-30', c.habit_days::integer, 30),
    ('tasks-100', c.tasks::integer, 100)
  ) as b (badge_key, have, need);

revoke all on public.badge_progress from anon, authenticated;
grant select on public.badge_progress to authenticated;

-- ---------------------------------------------------------------------------
-- Award whatever has been reached. Runs each time someone's XP goes up.
-- ---------------------------------------------------------------------------
create or replace function public.award_badges(who uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.badges (user_id, badge_key)
  select user_id, badge_key from public.badge_progress
  where user_id = who and have >= need
  on conflict (user_id, badge_key) do nothing;
$$;
revoke all on function public.award_badges(uuid) from public, anon, authenticated;

create or replace function public.xp_badges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.award_badges(new.id);
  return null;
end;
$$;

drop trigger if exists profiles_badges on public.profiles;
create trigger profiles_badges after update of xp on public.profiles
  for each row when (new.xp > old.xp) execute function public.xp_badges();

-- Changing a finished task's category moves it in or out of Homework hero
create or replace function public.item_category_badges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.xp_events set category = new.category
  where user_id = new.user_id and key = 'task:' || new.id;
  if found then
    perform public.award_badges(new.user_id);
  end if;
  return null;
end;
$$;

drop trigger if exists items_category_badges on public.items;
create trigger items_category_badges after update of category on public.items
  for each row when (new.category is distinct from old.category)
  execute function public.item_category_badges();

-- Badges for everything done so far
insert into public.badges (user_id, badge_key)
select user_id, badge_key from public.badge_progress where have >= need
on conflict (user_id, badge_key) do nothing;

-- ---------------------------------------------------------------------------
-- The color theme and avatar item someone picked. Empty means the usual look.
-- Which level unlocks what is in src/lib/looks.js; these are only for show.
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists look text;
alter table public.profiles add column if not exists avatar text;
alter table public.profiles drop constraint if exists profiles_look_short;
alter table public.profiles add constraint profiles_look_short
  check (char_length(look) <= 40 and char_length(avatar) <= 40);
grant update (look, avatar) on public.profiles to authenticated;
