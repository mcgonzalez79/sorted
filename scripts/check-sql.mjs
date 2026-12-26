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

// XP for what was done before 0004: a finished task, two of two habits on one day, one of two on
// the next, and the tick of a habit that's gone
const [maya, leo] = (await db.query('select id from auth.users order by created_at')).rows.map((r) => r.id);
await db.exec(`
  insert into public.items (id, user_id, title, is_habit, done_at, created_at) values
    ('00000000-0000-4000-8000-000000000001', '${maya}', 'done', false, now(), '2026-12-20T15:00Z'),
    ('00000000-0000-4000-8000-000000000002', '${maya}', 'open', false, null, '2026-12-20T15:00Z'),
    ('00000000-0000-4000-8000-000000000003', '${maya}', 'habit 1', true, null, '2026-12-20T15:00Z'),
    ('00000000-0000-4000-8000-000000000004', '${maya}', 'habit 2', true, null, '2026-12-20T15:00Z'),
    ('00000000-0000-4000-8000-000000000005', '${maya}', 'gone', true, null, '2026-12-20T15:00Z');
  insert into public.habit_checks (user_id, item_id, check_date) values
    ('${maya}', '00000000-0000-4000-8000-000000000003', '2026-12-21'),
    ('${maya}', '00000000-0000-4000-8000-000000000004', '2026-12-21'),
    ('${maya}', '00000000-0000-4000-8000-000000000003', '2026-12-22'),
    ('${maya}', '00000000-0000-4000-8000-000000000005', '2026-12-22');
  delete from public.items where title = 'gone';
`);
migrations.push('migrations/0004_xp.sql');
await db.exec(await read(migrations.at(-1)));
// Badges for what was done before 0005: seven days of habits
await db.exec(`insert into public.xp_events (user_id, key, points, created_at)
  select '${leo}', 'habit:x:2026-12-0' || n, 5, '2026-12-01T20:00Z' from generate_series(1, 7) n`);
migrations.push('migrations/0005_badges_looks.sql');
await db.exec(await read(migrations.at(-1)));
const badgesOf = async (user) =>
  (await db.query('select badge_key from public.badges where user_id = $1 order by badge_key', [user])).rows.map((r) => r.badge_key).join(' ');
const expectBadges = async (user, want, what) => {
  const got = await badgesOf(user);
  if (got !== want) throw new Error(`${what}: expected badges "${want}", got "${got}"`);
};
await expectBadges(leo, 'habits-7', 'badges for the past');
await expectBadges(maya, '', 'no badges yet');
await db.exec(`delete from public.badges; delete from public.xp_events where user_id = '${leo}'`);
const xpOf = async (user) => (await db.query('select xp from public.profiles where id = $1', [user])).rows[0].xp;
const expectXp = async (user, want, what) => {
  const got = await xpOf(user);
  const sum = (await db.query('select coalesce(sum(points), 0)::int as n from public.xp_events where user_id = $1', [user])).rows[0].n;
  if (got !== want || sum !== want) throw new Error(`${what}: expected ${want} XP, got ${got} (events add up to ${sum})`);
};
await expectXp(maya, 10 + 4 * 5 + 25, 'XP for the past');
await expectXp(leo, 0, 'no past, no XP');
// Running them twice must also work (safe to re-run)
for (const m of migrations) await db.exec(await read(m));
await expectXp(maya, 55, 'running 0004 again');
await db.exec('delete from public.items; delete from public.habit_checks; delete from public.xp_events; update public.profiles set xp = 0');
console.log('xp: past tasks, habits and full days counted once');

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

// XP, acting as each account like the app does
const as = async (user, sql, params) => {
  await db.exec(`set role authenticated; set request.jwt.claims = '{"sub":"${user}"}'`);
  try {
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('reset role; reset request.jwt.claims');
  }
};
await db.exec('delete from public.xp_events; update public.profiles set xp = 0');
const add = async (title, habitDays) =>
  (await as(a, 'insert into public.items (title, is_habit, repeat_days) values ($1, $2, $3) returning id', [title, habitDays !== undefined, habitDays ?? null]))[0].id;
const day = (await db.query('select current_date::text as d, extract(dow from current_date)::int as dow')).rows[0];
const tickHabit = (id, date = day.d) => as(a, 'insert into public.habit_checks (item_id, check_date) values ($1, $2)', [id, date]);
const untick = (id) => as(a, 'delete from public.habit_checks where item_id = $1 and check_date = $2', [id, day.d]);

const task = await add('task');
const finish = (on) => as(a, `update public.items set done_at = ${on ? 'now()' : 'null'} where id = $1`, [task]);
await expectXp(a, 0, 'adding a task');
await finish(true);
await finish(true);
await expectXp(a, 10, 'finishing a task, once');
await finish(false);
await expectXp(a, 0, 'taking it back');
await finish(true);
const row = (await as(a, 'delete from public.items where id = $1 returning id, title, done_at', [task]))[0];
await expectXp(a, 10, 'deleting a finished task keeps its XP');
await as(a, 'insert into public.items (id, title, done_at) values ($1, $2, $3)', [row.id, row.title, row.done_at]);
await expectXp(a, 10, "undoing the delete doesn't pay twice");

const h1 = await add('h1', null);
const h2 = await add('h2', [day.dow]);
await add('another day', [(day.dow + 1) % 7]);
await tickHabit(h1);
await expectXp(a, 15, 'one habit');
await tickHabit(h2);
await expectXp(a, 45, "all of the day's habits");
await untick(h2);
await expectXp(a, 15, 'unticking takes back the habit and the bonus');
await tickHabit(h2);
await as(a, 'delete from public.items where id = $1', [h2]);
await expectXp(a, 45, 'deleting a habit keeps its XP');
await as(a, 'insert into public.items (id, title, is_habit) values ($1, $2, true)', [h2, 'h2']);
await tickHabit(h2);
await expectXp(a, 45, "undoing that doesn't pay twice");
await tickHabit(h1, (await db.query('select (current_date + 5)::text as d')).rows[0].d);
await expectXp(a, 45, 'a phone set to next week');

for (const [what, sql, params] of [
  ['write xp_events', "insert into public.xp_events (user_id, key, points) values ($1, 'x', 999)", [b]],
  ['delete xp_events', 'delete from public.xp_events', []],
  ['call give_xp', "select public.give_xp($1, 'x', 999)", [b]],
  ['call take_xp', "select public.take_xp($1, 'x')", [a]],
]) {
  let ok = false;
  await as(b, sql, params).then(() => (ok = true), () => {});
  if (ok) throw new Error(`the app should not be able to ${what}`);
}
if ((await as(b, 'select * from public.xp_events')).length) throw new Error("xp_events shows someone else's XP");
if ((await as(a, 'select * from public.xp_events')).length !== 4) throw new Error('xp_events should show your own XP');
await expectXp(b, 0, 'nobody else gets any');

// Removing an account still works, with XP and all
await db.exec("insert into auth.users (email) values ('gone@family.example')");
const gone = (await db.query("select id from auth.users where email like 'gone%'")).rows[0].id;
await db.exec(`insert into public.items (user_id, title, is_habit) values ('${gone}', 'h', true);
  insert into public.habit_checks (user_id, item_id, check_date) select user_id, id, current_date from public.items where user_id = '${gone}'`);
await expectXp(gone, 30, 'a habit and the bonus');
await db.exec(`delete from auth.users where id = '${gone}'`);
await db.exec('delete from public.items; delete from public.habit_checks');
console.log('xp: tasks, habits, the bonus, taking back, deleting and undo all add up, and only the database can give it');

// Badges, acting as the app
await db.exec('delete from public.xp_events; delete from public.badges; update public.profiles set xp = 0');
const finishIn = async (category) =>
  (await as(a, 'insert into public.items (title, category, done_at) values ($1, $2, now()) returning id', ['t', category]))[0].id;
const progressOf = async (user, key) => (await as(user, 'select have, need from public.badge_progress where badge_key = $1', [key]))[0];
// Early bird depends on the time of day the test runs, so events are moved to the evening
const evening = () => db.exec(`update public.xp_events set created_at = '2026-12-20T23:00Z'`);
const first = await finishIn('school');
for (let i = 0; i < 8; i++) await finishIn('school');
await evening();
await expectBadges(a, '', 'nine tasks');
const tenth = await finishIn('home');
await expectBadges(a, 'tasks-10', 'ten tasks');
await as(a, "update public.items set category = 'school' where id = $1", [tenth]);
await expectBadges(a, 'school-10 tasks-10', 'moving the tenth to School');
await as(a, 'delete from public.items where id = $1', [first]);
if ((await progressOf(a, 'school-10')).have !== 10) throw new Error('a deleted School task should still count');
await as(a, 'update public.items set done_at = null where id = $1', [tenth]);
if ((await progressOf(a, 'tasks-10')).have !== 9) throw new Error('unticking should lower the count');
await expectBadges(a, 'school-10 tasks-10', 'a badge is kept after unticking');
if ((await as(b, 'select * from public.badge_progress')).some((r) => r.user_id !== b || r.have))
  throw new Error("badge_progress shows someone else's numbers");

// Early bird: three different mornings, New York time (7:59 AM counts, 8:00 AM and 3:59 AM don't)
await db.exec('delete from public.xp_events; delete from public.badges; update public.profiles set xp = 0');
const at = (key, when) => db.query('insert into public.xp_events (user_id, key, points, created_at) values ($1, $2, 5, $3)', [a, key, when]);
await at('habit:x:2026-12-01', '2026-12-01T12:59Z');
await at('habit:y:2026-12-01', '2026-12-01T09:00Z');
await at('habit:x:2026-12-02', '2026-12-02T13:00Z');
await at('habit:x:2026-12-03', '2026-12-03T08:59Z');
if ((await progressOf(a, 'early-3')).have !== 1) throw new Error('early bird should count mornings from 4 to 8');

// Level 5 and seven full days
for (let d = 1; d <= 7; d++) await at(`day:2026-11-0${d}`, '2026-11-01T20:00Z');
await db.query('update public.profiles set xp = 699 where id = $1', [a]);
await expectBadges(a, 'sweep-7', 'seven full days, level 4');
await db.query('update public.profiles set xp = 700 where id = $1', [a]);
await expectBadges(a, 'level-5 sweep-7', 'level 5');

for (const [what, sql, params] of [
  ['add a badge', "insert into public.badges (badge_key) values ('tasks-100')", []],
  ['delete a badge', 'delete from public.badges', []],
  ['call award_badges', 'select public.award_badges($1)', [a]],
]) {
  let ok = false;
  await as(a, sql, params).then(() => (ok = true), () => {});
  if (ok) throw new Error(`the app should not be able to ${what}`);
}
// The app saves the chosen look, on your own profile only
await as(a, "update public.profiles set look = 'ocean', avatar = 'crown'");
const looks = (await db.query('select look from public.profiles where look is not null')).rows;
if (looks.length !== 1) throw new Error('a look should be saved on one profile only');
await db.exec('delete from public.items; delete from public.xp_events; delete from public.badges; update public.profiles set xp = 0, look = null, avatar = null');
console.log('badges: awarded once, kept for good, counted from the past too, and only the database can give them');

// 0006: 24 badges, for the past too, and running it twice changes nothing
const many = (user, prefix, n, extra) => db.query(
  `insert into public.xp_events (user_id, key, points, created_at) select $1, $2 || n ${extra?.key ?? ''}, 1, ${extra?.at ?? "'2026-11-03T20:00Z'::timestamptz"} from generate_series(1, $3::int) n`, [user, prefix, n]);
await many(a, 'habit:x:', 5, { key: "|| ':' || ('2026-10-01'::date + n)::text", at: "'2026-11-07T17:00Z'::timestamptz + n * interval '7 days'" }); // five Saturdays
await many(a, 'day:', 1);
await many(b, 'habit:z:', 100, { key: "|| ':' || ('2026-06-01'::date + n)::text" });
for (let i = 0; i < 2; i++) await db.exec(await read('migrations/0006_more_badges.sql'));
await expectBadges(a, 'habits-1 sweep-1 weekend-5', '0006, for the past');
await expectBadges(b, 'habits-1 habits-100 habits-30 habits-7', '100 days of habits');
await db.exec('delete from public.xp_events; delete from public.badges; update public.profiles set xp = 0');
const finishAt = async (category, when) => {
  await finishIn(category);
  await db.query("update public.xp_events set created_at = $1 where created_at > now() - interval '1 minute'", [when]);
};
for (const [i, c] of ['home', 'fun', 'me', 'home'].entries()) await finishAt(c, `2026-11-03T1${i + 5}:00Z`);
await finishAt('fun', '2026-11-04T05:30Z'); // half past midnight, the next day in New York
await db.query('update public.profiles set xp = xp + 1 where id = $1', [a]);
const busy = await progressOf(a, 'busy-5');
if (busy.have !== 4) throw new Error(`busy day should count one New York day, got ${busy.have}`);
if ((await progressOf(a, 'home-10')).have !== 2 || (await progressOf(a, 'fun-10')).have !== 2 || (await progressOf(a, 'me-10')).have !== 1)
  throw new Error('Home, Fun and Me tasks should be counted apart');
await finishAt('me', '2026-11-03T21:00Z');
await db.query('update public.profiles set xp = 2700 where id = $1', [a]);
const got = await badgesOf(a);
for (const k of ['busy-5', 'level-10', 'level-5', 'tasks-1']) if (!got.split(' ').includes(k)) throw new Error(`${k} is missing: ${got}`);
if ((await as(b, 'select * from public.badge_progress')).length !== 24) throw new Error('everyone should see their own 24 badges');
if ((await as(b, 'select * from public.badge_progress')).some((r) => r.user_id !== b)) throw new Error("0006 shows someone else's numbers");
let anonSees = true;
await db.exec('set role anon');
await db.query('select * from public.badge_progress').catch(() => (anonSees = false));
await db.exec('reset role');
if (anonSees) throw new Error('badge_progress should need an account');
await db.exec('delete from public.items; delete from public.xp_events; delete from public.badges; update public.profiles set xp = 0');
console.log('more badges: 24, counted from the past too, by New York days');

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
