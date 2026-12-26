-- Sorted · 0003 · habit recurrence and streaks (milestone 6)
-- Run in the Supabase SQL Editor after 0002_due_time.sql. Safe to re-run.

-- ---------------------------------------------------------------------------
-- Which weekdays a habit repeats on: 0 = Sunday ... 6 = Saturday.
-- Empty (null) means every day, so habits made before this keep working as they were.
-- ---------------------------------------------------------------------------
alter table public.items add column if not exists repeat_days smallint[];

alter table public.items drop constraint if exists items_repeat_days_valid;
alter table public.items add constraint items_repeat_days_valid check (
  repeat_days is null
  or (
    is_habit
    and cardinality(repeat_days) between 1 and 7
    and repeat_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  )
);

-- ---------------------------------------------------------------------------
-- Deleting a habit keeps the days it was ticked, so a streak never shrinks.
-- (The tick stays, without saying which habit it was for.)
-- ---------------------------------------------------------------------------
alter table public.habit_checks alter column item_id drop not null;
alter table public.habit_checks drop constraint if exists habit_checks_item_id_fkey;
alter table public.habit_checks add constraint habit_checks_item_id_fkey
  foreign key (item_id) references public.items (id) on delete set null;

-- A new check must still point at the same person's item. Only an existing check may lose
-- its item, which is what happens when the habit is deleted.
create or replace function public.check_habit_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.item_id is null then
    return new;
  end if;
  if not exists (
    select 1 from public.items i where i.id = new.item_id and i.user_id = new.user_id
  ) then
    raise exception 'habit check must belong to the owner of the item'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- habit_days: the days with at least one habit ticked. The streak counts these.
-- security_invoker keeps row-level security on: each person sees only their own days.
-- ---------------------------------------------------------------------------
create or replace view public.habit_days with (security_invoker = true) as
  select distinct user_id, check_date from public.habit_checks;

revoke all on public.habit_days from anon, authenticated;
grant select on public.habit_days to authenticated;
