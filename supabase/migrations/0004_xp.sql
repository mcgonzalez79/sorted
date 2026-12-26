-- Sorted · 0004 · XP (milestone 7)
-- Run in the Supabase SQL Editor after 0003_habit_repeat_streaks.sql. Safe to re-run.
--
-- The database hands out XP, so the app can't: +10 for a finished task, +5 for a ticked habit,
-- +25 when all of a day's habits are ticked. Unticking takes back what that tick earned.
-- Deleting a finished task or a habit keeps its XP.

-- ---------------------------------------------------------------------------
-- xp_events: one row for each thing that earned XP. The key makes sure nothing pays twice:
--   task:<item id>   habit:<item id>:<day>   day:<day> (the all-habits bonus)
-- profiles.xp is the running total.
-- ---------------------------------------------------------------------------
create table if not exists public.xp_events (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- Everyone can read their own, and nobody can write any from the app
alter table public.xp_events enable row level security;
drop policy if exists "xp_events: read own" on public.xp_events;
create policy "xp_events: read own" on public.xp_events
  for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.xp_events from anon, authenticated;
grant select on public.xp_events to authenticated;

-- ---------------------------------------------------------------------------
-- Give or take back XP. Only the triggers below may call these.
-- ---------------------------------------------------------------------------
create or replace function public.give_xp(who uuid, what text, amount integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.xp_events (user_id, key, points) values (who, what, amount)
  on conflict do nothing;
  if found then
    update public.profiles set xp = xp + amount where id = who;
  end if;
end;
$$;

create or replace function public.take_xp(who uuid, what text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  amount integer;
begin
  delete from public.xp_events where user_id = who and key = what returning points into amount;
  if found then
    update public.profiles set xp = greatest(0, xp - amount) where id = who;
  end if;
end;
$$;

revoke all on function public.give_xp(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.take_xp(uuid, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tasks: +10 when finished
-- ---------------------------------------------------------------------------
create or replace function public.item_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.done_at is not null and not new.is_habit then
    perform public.give_xp(new.user_id, 'task:' || new.id, 10);
  elsif tg_op = 'UPDATE' then
    perform public.take_xp(new.user_id, 'task:' || new.id);
  end if;
  return null;
end;
$$;

drop trigger if exists items_xp on public.items;
create trigger items_xp after insert or update of done_at, is_habit on public.items
  for each row execute function public.item_xp();

-- ---------------------------------------------------------------------------
-- Habits: +5 for each tick, +25 once all of that day's habits are ticked
-- ---------------------------------------------------------------------------
create or replace function public.habit_check_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.item_id is not null then
      perform public.take_xp(old.user_id, 'habit:' || old.item_id || ':' || old.check_date);
      perform public.take_xp(old.user_id, 'day:' || old.check_date);
    end if;
    return null;
  end if;

  -- Only around today (phones can be a day off the server's clock), so moving the
  -- phone's date forward doesn't earn next week's XP.
  if abs(new.check_date - current_date) > 1 then
    return null;
  end if;

  -- One tick at a time per person, so two quick ticks can't both miss the bonus
  perform 1 from public.profiles where id = new.user_id for update;
  perform public.give_xp(new.user_id, 'habit:' || new.item_id || ':' || new.check_date, 5);
  if not exists (
    select 1 from public.items i
    where i.user_id = new.user_id
      and i.is_habit
      and (i.repeat_days is null or extract(dow from new.check_date)::smallint = any (i.repeat_days))
      and not exists (
        select 1 from public.habit_checks c where c.item_id = i.id and c.check_date = new.check_date
      )
  ) then
    perform public.give_xp(new.user_id, 'day:' || new.check_date, 25);
  end if;
  return null;
end;
$$;

drop trigger if exists habit_checks_xp on public.habit_checks;
create trigger habit_checks_xp after insert or delete on public.habit_checks
  for each row execute function public.habit_check_xp();

-- ---------------------------------------------------------------------------
-- XP for everything done before this ran. Happens once, while xp_events is still empty.
-- A past day's bonus goes by today's habits that already existed then (New York time).
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from public.xp_events) then
    return;
  end if;

  insert into public.xp_events (user_id, key, points, created_at)
  select user_id, 'task:' || id, 10, done_at
  from public.items where done_at is not null and not is_habit;

  -- A deleted habit's ticks still count; they go by the tick's own id
  insert into public.xp_events (user_id, key, points, created_at)
  select user_id, 'habit:' || coalesce(item_id, id) || ':' || check_date, 5, created_at
  from public.habit_checks;

  insert into public.xp_events (user_id, key, points, created_at)
  select d.user_id, 'day:' || d.check_date, 25, d.last_tick
  from (
    select user_id, check_date, max(created_at) as last_tick
    from public.habit_checks group by user_id, check_date
  ) d
  where not exists (
    select 1 from public.items i
    where i.user_id = d.user_id
      and i.is_habit
      and (i.created_at at time zone 'America/New_York')::date <= d.check_date
      and (i.repeat_days is null or extract(dow from d.check_date)::smallint = any (i.repeat_days))
      and not exists (
        select 1 from public.habit_checks c where c.item_id = i.id and c.check_date = d.check_date
      )
  );

  update public.profiles p
  set xp = coalesce((select sum(e.points) from public.xp_events e where e.user_id = p.id), 0);
end;
$$;
