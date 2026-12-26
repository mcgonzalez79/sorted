# sorted

A planner app for tasks, plans and habits, built for (and with) a family of tweens and teens.
Live at **https://mcgonzalez79.github.io/sorted/**, installable on a phone's home screen.

- Front end: [Svelte 5](https://svelte.dev) + [Vite](https://vite.dev), deployed to GitHub Pages by GitHub Actions
- Accounts and data: [Supabase](https://supabase.com) (sign-ups are off; accounts are created by hand)
- Look: Style 1 "Pastel Grotesk", light and dark, with the Tick-o logo

## Run it locally

```sh
npm install
npm run dev        # http://localhost:5173/sorted/
npm run build      # production build in dist/
npm test           # unit tests for due dates and task sorting
npm run test:sql   # checks the database tables and row-level security in an in-memory Postgres
```

The Supabase project URL and publishable key are built in (they are safe to be public: row-level
security decides what each account can see). To point at a different project, create `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Never put the secret (service role) key in this repo.

## Project layout

```
src/
  styles/tokens.css   colors, fonts and sizes for light and dark mode
  styles/app.css      shared building blocks (fields, buttons, cards, labels)
  components/         reusable pieces (Logo, TaskRow, TaskSheet)
  screens/            Login, Tasks (the landing screen until the tab bar arrives)
  lib/                Supabase client, auth state, light/dark theme, tasks store, date helpers
tests/                unit tests (node --test)
public/icons/         Tick-o app icons (SVG sources and PNGs; `npm run icons` regenerates the PNGs)
supabase/
  migrations/         SQL to run in the Supabase SQL Editor, in order
  tests/rls_check.sql proves one account can't see or change another's data
```

## Screen sizes

The layout is in `src/styles/app.css`. A phone gets one column with the tab bar at the bottom. From 700px
wide the tab bar is a rail on the left, and from 900px the two `.pane`s of each screen sit side by side
(below that they're `display: contents`, so they stack in the same order).

## Database setup (one time)

1. Supabase dashboard > **SQL Editor** > **New query**, paste `supabase/migrations/0001_foundation.sql`, **Run**.
2. Run the later files in `supabase/migrations/` the same way, in number order.
3. New query, paste `supabase/tests/rls_check.sql`, **Run**. The result should say **All RLS checks passed**.
   It uses the two oldest accounts and rolls everything back, so it leaves no test data.

Run a new migration **before** testing or merging the pull request that adds it.

XP is given by the database itself (`0004_xp.sql`), so the app can only read it. Level sizes and titles
are in `src/lib/levels.js`.

Badges are awarded by the database too (`0005_badges_looks.sql`, `0006_more_badges.sql`); their names and hints are in
`src/lib/badges.js`. Color themes, and the level that unlocks each, are in `src/lib/looks.js`
(colors in `src/styles/tokens.css`). Avatar parts are in `src/lib/avatar.js`, drawn in `Avatar.svelte`.

Each account gets a profile automatically. Its display name starts as the part of the email before
the @; change it in **Table Editor > profiles**.

## Adding an account

Supabase dashboard > **Authentication > Users > Add user > Create new user**, with
**Auto Confirm User** ticked.
