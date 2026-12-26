-- Sorted · 0006 · more badges (milestone 8)
-- Run in the Supabase SQL Editor after 0005_badges_looks.sql. Safe to re-run.
-- (Running 0005 again takes the new badges out of the view below, so run this one after it again.)
--
-- Grows badge_progress from 8 badges to 24. Everything is still counted from xp_events, so what
-- was done before this ran counts too. The names are in src/lib/badges.js, in the same order.
-- Days go by New York time. Early bird is 4 to 8 in the morning. Level 5 starts at 700 XP and
-- level 10 at 2700 (levels.js). Busy day is the most tasks finished in one day.
create or replace view public.badge_progress with (security_invoker = true) as
  select c.user_id, b.badge_key, b.have, b.need
  from (
    select p.id as user_id, p.xp,
      count(*) filter (where e.key like 'task:%') as tasks,
      count(*) filter (where e.key like 'task:%' and e.category = 'school') as school,
      count(*) filter (where e.key like 'task:%' and e.category = 'home') as home,
      count(*) filter (where e.key like 'task:%' and e.category = 'fun') as fun,
      count(*) filter (where e.key like 'task:%' and e.category = 'me') as me,
      count(distinct right(e.key, 10)) filter (where e.key like 'habit:%') as habit_days,
      count(*) filter (where e.key like 'day:%') as full_days,
      count(distinct (e.created_at at time zone 'America/New_York')::date) filter (
        where extract(hour from e.created_at at time zone 'America/New_York') between 4 and 7
      ) as early_days,
      count(distinct (e.created_at at time zone 'America/New_York')::date) filter (
        where extract(isodow from e.created_at at time zone 'America/New_York') >= 6
      ) as weekend_days,
      coalesce((
        select max(d.n) from (
          select count(*) as n from public.xp_events t
          where t.user_id = p.id and t.key like 'task:%'
          group by (t.created_at at time zone 'America/New_York')::date
        ) d
      ), 0) as busiest
    from public.profiles p
    left join public.xp_events e on e.user_id = p.id
    group by p.id
  ) c
  cross join lateral (values
    ('tasks-1', c.tasks::integer, 1),
    ('habits-1', c.habit_days::integer, 1),
    ('sweep-1', c.full_days::integer, 1),
    ('tasks-10', c.tasks::integer, 10),
    ('school-10', c.school::integer, 10),
    ('habits-7', c.habit_days::integer, 7),
    ('early-3', c.early_days::integer, 3),
    ('level-5', c.xp, 700),
    ('busy-5', c.busiest::integer, 5),
    ('home-10', c.home::integer, 10),
    ('fun-10', c.fun::integer, 10),
    ('me-10', c.me::integer, 10),
    ('weekend-5', c.weekend_days::integer, 5),
    ('sweep-7', c.full_days::integer, 7),
    ('tasks-50', c.tasks::integer, 50),
    ('habits-30', c.habit_days::integer, 30),
    ('tasks-100', c.tasks::integer, 100),
    ('early-10', c.early_days::integer, 10),
    ('school-50', c.school::integer, 50),
    ('home-50', c.home::integer, 50),
    ('sweep-30', c.full_days::integer, 30),
    ('habits-100', c.habit_days::integer, 100),
    ('tasks-250', c.tasks::integer, 250),
    ('level-10', c.xp, 2700)
  ) as b (badge_key, have, need);

revoke all on public.badge_progress from anon, authenticated;
grant select on public.badge_progress to authenticated;

-- Badges for everything done so far
insert into public.badges (user_id, badge_key)
select user_id, badge_key from public.badge_progress where have >= need
on conflict (user_id, badge_key) do nothing;
