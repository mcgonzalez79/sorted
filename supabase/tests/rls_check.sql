-- Sorted · row-level security check
-- Proves that one account can't see or change another account's data.
-- Needs at least two accounts in Authentication > Users (the kids' accounts are fine).
-- Run in SQL Editor after all the files in supabase/migrations/. Everything is rolled back at the end,
-- so it leaves no test data behind. Success: the last result says "All RLS checks passed".

begin;

-- Pick the two oldest accounts as A and B
select set_config('rls.a', (select id::text from auth.users order by created_at limit 1), true);
select set_config('rls.b', (select id::text from auth.users order by created_at offset 1 limit 1), true);

do $$
begin
  if current_setting('rls.b', true) is null or current_setting('rls.b', true) = '' then
    raise exception 'Need at least two accounts in Authentication > Users to run this check';
  end if;
end;
$$;

-- Give account A a badge, as the database would (the app can't)
insert into public.badges (user_id, badge_key) values (current_setting('rls.a')::uuid, 'rls-check');

-- Act as account A: add a habit and a check
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('rls.a'), 'role', 'authenticated')::text, true);

insert into public.items (title, is_habit) values ('RLS check: A''s habit', true);
insert into public.habit_checks (item_id, check_date)
  select id, current_date from public.items where title = 'RLS check: A''s habit';

do $$
begin
  if (select count(*) from public.items where title = 'RLS check: A''s habit') <> 1 then
    raise exception 'FAIL: A cannot see their own item';
  end if;
  if (select count(*) from public.profiles) <> 1 then
    raise exception 'FAIL: A should see exactly one profile (their own)';
  end if;
  if (select count(*) from public.badges where badge_key = 'rls-check') <> 1 then
    raise exception 'FAIL: A cannot see their own badge';
  end if;
  begin
    insert into public.badges (badge_key) values ('sneaky');
    raise exception 'FAIL: A gave themselves a badge';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Switch to account B
select set_config('request.jwt.claims', json_build_object('sub', current_setting('rls.b'), 'role', 'authenticated')::text, true);

do $$
declare
  a uuid := current_setting('rls.a')::uuid;
  a_item uuid;
  n int;
begin
  -- B can't read A's rows
  if exists (select 1 from public.items where user_id = a) then raise exception 'FAIL: B can see A''s items'; end if;
  if exists (select 1 from public.habit_checks where user_id = a) then raise exception 'FAIL: B can see A''s habit checks'; end if;
  if exists (select 1 from public.badges where user_id = a) then raise exception 'FAIL: B can see A''s badges'; end if;
  if exists (select 1 from public.profiles where id = a) then raise exception 'FAIL: B can see A''s profile'; end if;

  -- B can't change or delete A's rows (RLS makes them invisible, so 0 rows are touched)
  update public.items set title = 'hacked' where user_id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: B updated A''s items'; end if;
  delete from public.items where user_id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: B deleted A''s items'; end if;
  update public.profiles set display_name = 'hacked' where id = a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: B updated A''s profile'; end if;

  -- B can't add rows in A's name
  begin
    insert into public.items (user_id, title) values (a, 'sneaky');
    raise exception 'FAIL: B added an item as A';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.badges (user_id, badge_key) values (a, 'sneaky');
    raise exception 'FAIL: B added a badge as A';
  exception when insufficient_privilege then null;
  end;

  -- B can't check off A's habit, even under B's own name
  reset role;
  select id into a_item from public.items where user_id = a and title = 'RLS check: A''s habit';
  set local role authenticated;
  begin
    insert into public.habit_checks (item_id, check_date) values (a_item, current_date + 1);
    raise exception 'FAIL: B checked off A''s habit';
  exception when insufficient_privilege then null;
  end;

  -- B can't give themselves XP
  begin
    update public.profiles set xp = 9999 where id = current_setting('rls.b')::uuid;
    raise exception 'FAIL: B changed their own XP';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Logged-out visitors can't read anything
reset role;
set local role anon;
do $$
begin
  begin
    perform 1 from public.items limit 1;
    raise exception 'FAIL: logged-out visitors can read items';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;
select 'All RLS checks passed' as result;

rollback;
