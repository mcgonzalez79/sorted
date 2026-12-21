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
const migrations = ['migrations/0001_foundation.sql', 'migrations/0002_due_time.sql'];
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
