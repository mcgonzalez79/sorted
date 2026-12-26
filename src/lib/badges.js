// Badges (milestone 8), in the order they show on the Me tab. The database counts and awards
// them (supabase/migrations/0005_badges_looks.sql), so a new badge needs a line in both places.
// Pure, so it can be unit tested.
export const BADGES = [
  { key: 'tasks-10', name: 'First 10 tasks', how: 'Finish 10 tasks.', unit: 'tasks', color: 'var(--mint)' },
  { key: 'school-10', name: 'Homework hero', how: 'Finish 10 School tasks.', unit: 'School tasks', color: 'var(--blue)' },
  { key: 'habits-7', name: '7 days of habits', how: 'Tick a habit on 7 days. They don’t have to be in a row.', unit: 'days', color: 'var(--butter)' },
  { key: 'early-3', name: 'Early bird', how: 'Finish something before 8 in the morning, on 3 days.', unit: 'mornings', color: 'var(--pink)' },
  { key: 'sweep-7', name: 'Clean sweep', how: 'Tick all of a day’s habits, on 7 days.', unit: 'days', color: 'var(--lavender)' },
  { key: 'level-5', name: 'Level 5', how: 'Reach level 5.', unit: 'XP', color: 'var(--peach)' },
  { key: 'habits-30', name: '30 days of habits', how: 'Tick a habit on 30 days. They don’t have to be in a row.', unit: 'days', color: 'var(--butter)' },
  { key: 'tasks-100', name: '100 tasks', how: 'Finish 100 tasks.', unit: 'tasks', color: 'var(--mint)' },
];

export const badgeOf = (key) => BADGES.find((b) => b.key === key) || null;

/** "4 of 10 tasks", or '' when the numbers aren't known. */
export const progressLine = (badge, progress) =>
  progress ? `${Math.min(progress.have, progress.need)} of ${progress.need} ${badge.unit}` : '';
