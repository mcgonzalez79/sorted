// XP and levels (milestone 7). Pure functions so they can be unit tested.
// The database hands out the XP (supabase/migrations/0004_xp.sql); keep POINTS the same as there.
export const POINTS = { task: 10, habit: 5, allHabits: 25 };

// One title for each level; the last one stays from there on up.
export const TITLES = [
  'Rookie Planner',
  'List Maker',
  'Goal Getter',
  'Task Ninja',
  'Day Boss',
  'Focus Machine',
  'Week Wizard',
  'Plan Master',
  'Main Character',
  'Sorted Legend',
];

export const titleOf = (level) => TITLES[Math.min(level, TITLES.length) - 1];

/** Total XP a level starts at: 0, 100, 250, 450, 700, 1000... Each level takes 50 more than the last. */
export const levelStart = (level) => 25 * (level - 1) * (level + 2);

/** Everything the level cards show for a total amount of XP. */
export function levelInfo(xp) {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  const start = levelStart(level);
  const span = levelStart(level + 1) - start;
  const into = xp - start;
  // Past the last title, the next thing to aim for is just the number
  const nextTitle = level < TITLES.length ? titleOf(level + 1) : `Level ${level + 1}`;
  return { xp, level, title: titleOf(level), nextTitle, into, span, toGo: span - into, share: into / span };
}

/** The toast after ticking something: how much XP it gave, if any. */
export function cheer(gained, bonus) {
  if (gained <= 0) return 'NICE WORK';
  return `+${gained} XP · ${bonus ? 'ALL HABITS DONE' : 'NICE WORK'}`;
}
