// Runs the Supabase migration and the RLS check against an in-memory Postgres
// (PGlite) with a small stand-in for Supabase's auth schema and roles.
// Catches SQL mistakes and RLS holes before anything touches the real project.
//   npm run test:sql
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const read = (p) => readFile(new URL(`../supabase/${p}`, import.meta.url), 'utf8');

// Minimal imitation of what Supabase sets up before our migration runs
const supabaseStub = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    created_at timestamptz not null default now()
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid
  $$;
  grant execute on function auth.uid() to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  -- Supabase grants table rights to these roles by default; RLS is what protects data
  alter default privileges in schema public grant all on tables to anon, authenticated;
  insert into auth.users (email, created_at) values
    ('maya@family.example', now() - interval '2 days'),
    ('leo@family.example', now() - interval '1 day');
`;

const db = new PGlite();
await db.exec(supabaseStub);
const migrations = ['migrations/0001_foundation.sql', 'migrations/0002_due_time.sql', 'migrations/0003_habit_repeat_streaks.sql'];
for (const m of migrations) await db.exec(await read(m));
// Running them twice must also work (safe to re-run)
for (const m of migrations) await db.exec(await read(m));

// A time needs a date
await db.exec(`insert into public.items (user_id, title, due_date, due_time)
  select id, 'timed', '2026-12-21', '15:30' from auth.users limit 1`);
let refused = false;
try {
  await db.exec(`insert into public.items (user_id, title, due_time) select id, 'no date', '15:30' from auth.users limit 1`);
} catch {
  refused = true;
}
if (!refused) throw new Error('a time without a date should be refused');
await db.exec('delete from public.items');
console.log('due_time: needs a date, as planned');

// Repeat days: habits only, at least one day, real weekdays
const [a, b] = (await db.query('select id from auth.users order by created_at')).rows.map((r) => r.id);
const addItem = (habit, days) =>
  db.query('insert into public.items (user_id, title, is_habit, repeat_days) values ($1, $2, $3, $4) returning id', [a, 'repeats', habit, days]);
for (const [habit, days] of [[false, [1]], [true, []], [true, [7]]]) {
  let ok = false;
  await addItem(habit, days).then(() => (ok = true), () => {});
  if (ok) throw new Error(`repeat_days ${JSON.stringify(days)} with is_habit ${habit} should be refused`);
}
const habit = (await addItem(true, [1, 3, 5])).rows[0].id;
const every = (await addItem(true, null)).rows[0].id;
console.log('repeat_days: checked');

// Streak days: one per day however many ticks, own days only, and kept when a habit is deleted
for (const [item, day] of [[habit, '2026-12-21'], [every, '2026-12-21'], [every, '2026-12-22']])
  await db.query('insert into public.habit_checks (user_id, item_id, check_date) values ($1, $2, $3)', [a, item, day]);
const daysSeenBy = async (user) => {
  await db.exec(`set role authenticated; set request.jwt.claims = '{"sub":"${user}"}'`);
  const n = (await db.query('select count(*)::int as n from public.habit_days')).rows[0].n;
  await db.exec('reset role; reset request.jwt.claims');
  return n;
};
if ((await daysSeenBy(a)) !== 2) throw new Error('habit_days should list each ticked day once');
if ((await daysSeenBy(b)) !== 0) throw new Error("habit_days shows someone else's days");
await db.exec(`set role authenticated; set request.jwt.claims = '{"sub":"${a}"}'`);
await db.exec('delete from public.items');
let loose = false;
await db.query("insert into public.habit_checks (check_date) values ('2026-12-23')").then(() => (loose = true), () => {});
await db.exec('reset role; reset request.jwt.claims');
if (loose) throw new Error('a new check without a habit should be refused');
if ((await daysSeenBy(a)) !== 2) throw new Error('deleting a habit should keep its streak days');
await db.exec('delete from public.habit_checks');
console.log('habit_days: own days only, kept when a habit is deleted');

const profiles = await db.query('select display_name from public.profiles order by display_name');
console.log('profiles created:', profiles.rows.map((r) => r.display_name).join(', '));

const results = await db.exec(await read('tests/rls_check.sql'));
const last = results.findLast((r) => r.rows?.length);
console.log(last.rows[0].result);
if (last.rows[0].result !== 'All RLS checks passed') process.exit(1);

// The check must leave nothing behind
const left = await db.query('select count(*)::int as n from public.items');
if (left.rows[0].n !== 0) throw new Error('RLS check left test rows behind');
console.log('no test data left behind');
