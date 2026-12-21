-- Sorted · 0002 · optional time on a task (family test week ask, milestone 5.5)
-- Run in the Supabase SQL Editor after 0001_foundation.sql. Safe to re-run.
-- A time only makes sense with a due date, and every-day habits have no due date.

alter table public.items add column if not exists due_time time;

alter table public.items drop constraint if exists items_due_time_needs_date;
alter table public.items add constraint items_due_time_needs_date
  check (due_time is null or due_date is not null);
