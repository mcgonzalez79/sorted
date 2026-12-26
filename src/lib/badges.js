// Badges (milestone 8), in the order they show on the Me tab. The database counts and awards
// them (supabase/migrations/0005_badges_looks.sql), so a new badge needs a line in both places.
// shape, color, deep and mark (the number on the banner) are for the medal in BadgeIcon.svelte.
// Pure, so it can be unit tested.
export const BADGES = [
  { key: 'tasks-10', name: 'First 10 tasks', how: 'Finish 10 tasks.', unit: 'tasks', shape: 'flower', color: '#a6ebc9', deep: '#15803d', mark: '10' },
  { key: 'school-10', name: 'Homework hero', how: 'Finish 10 School tasks.', unit: 'School tasks', shape: 'shield', color: '#a8c8ff', deep: '#2456c4', mark: '10' },
  { key: 'habits-7', name: '7 days of habits', how: 'Tick a habit on 7 days. They don’t have to be in a row.', unit: 'days', shape: 'round', color: '#ffd977', deep: '#c2570c', mark: '7' },
  { key: 'early-3', name: 'Early bird', how: 'Finish something before 8 in the morning, on 3 days.', unit: 'mornings', shape: 'sun', color: '#ffb3c7', deep: '#c2305a', mark: '3' },
  { key: 'sweep-7', name: 'Clean sweep', how: 'Tick all of a day’s habits, on 7 days.', unit: 'days', shape: 'hexagon', color: '#c9b6ff', deep: '#6636d0', mark: '7' },
  { key: 'level-5', name: 'Level 5', how: 'Reach level 5.', unit: 'XP', shape: 'star', color: '#ffc6a5', deep: '#c2410c', mark: '5' },
  { key: 'habits-30', name: '30 days of habits', how: 'Tick a habit on 30 days. They don’t have to be in a row.', unit: 'days', shape: 'octagon', color: '#ffd24a', deep: '#946200', mark: '30' },
  { key: 'tasks-100', name: '100 tasks', how: 'Finish 100 tasks.', unit: 'tasks', shape: 'diamond', color: '#8fe8dc', deep: '#0f766e', mark: '100' },
];

export const badgeOf = (key) => BADGES.find((b) => b.key === key) || null;

/** "4 of 10 tasks", or '' when the numbers aren't known. */
export const progressLine = (badge, progress) =>
  progress ? `${Math.min(progress.have, progress.need)} of ${progress.need} ${badge.unit}` : '';

const share = (p) => (p ? Math.min(1, p.have / p.need) : 0);

/** The badge that's closest to being earned, or null when they all are. */
export function nextBadge(earned, progress) {
  const left = BADGES.filter((b) => !earned[b.key]);
  return left.reduce((best, b) => (best && share(progress[best.key]) >= share(progress[b.key]) ? best : b), null);
}
