// Badges (milestone 8), in the order they show on the Me tab. The database counts and awards
// them (badge_progress, last in supabase/migrations/0006_more_badges.sql), so a new badge needs a line
// in both places. The Me tab shows them in pages of eight.
// shape, color, deep and mark (the number on the banner) are for the medal in BadgeIcon.svelte.
// Pure, so it can be unit tested.
export const BADGES = [
  // Getting started
  { key: 'tasks-1', name: 'First one done', how: 'Finish your first task.', unit: 'tasks', shape: 'round', color: '#c8efa0', deep: '#3f7d1c', mark: '1' },
  { key: 'habits-1', name: 'First habit', how: 'Tick your first habit.', unit: 'days', shape: 'hexagon', color: '#a6ebc9', deep: '#15803d', mark: '1' },
  { key: 'sweep-1', name: 'Perfect day', how: 'Tick all of a day’s habits.', unit: 'days', shape: 'flower', color: '#ffe08a', deep: '#a16207', mark: '1' },
  { key: 'tasks-10', name: 'First 10 tasks', how: 'Finish 10 tasks.', unit: 'tasks', shape: 'flower', color: '#a6ebc9', deep: '#15803d', mark: '10' },
  { key: 'school-10', name: 'Homework hero', how: 'Finish 10 School tasks.', unit: 'School tasks', shape: 'shield', color: '#a8c8ff', deep: '#2456c4', mark: '10' },
  { key: 'habits-7', name: '7 days of habits', how: 'Tick a habit on 7 days. They don’t have to be in a row.', unit: 'days', shape: 'round', color: '#ffd977', deep: '#c2570c', mark: '7' },
  { key: 'early-3', name: 'Early bird', how: 'Finish something before 8 in the morning, on 3 days.', unit: 'mornings', shape: 'sun', color: '#ffb3c7', deep: '#c2305a', mark: '3' },
  { key: 'level-5', name: 'Level 5', how: 'Reach level 5.', unit: 'XP', shape: 'star', color: '#ffc6a5', deep: '#c2410c', mark: '5' },
  // Getting good
  { key: 'busy-5', name: 'Busy day', how: 'Finish 5 tasks in one day.', unit: 'tasks in a day', shape: 'sun', color: '#ffc6a5', deep: '#c2410c', mark: '5' },
  { key: 'home-10', name: 'Home helper', how: 'Finish 10 Home tasks.', unit: 'Home tasks', shape: 'shield', color: '#ffcba8', deep: '#b4501a', mark: '10' },
  { key: 'fun-10', name: 'Fun finder', how: 'Finish 10 Fun tasks.', unit: 'Fun tasks', shape: 'star', color: '#ffb3d9', deep: '#b8267e', mark: '10' },
  { key: 'me-10', name: 'Me time', how: 'Finish 10 Me tasks.', unit: 'Me tasks', shape: 'diamond', color: '#d8c6ff', deep: '#6d3fd1', mark: '10' },
  { key: 'weekend-5', name: 'Weekend warrior', how: 'Finish something on 5 weekend days.', unit: 'weekend days', shape: 'octagon', color: '#9fdcff', deep: '#0b6aa8', mark: '5' },
  { key: 'sweep-7', name: 'Clean sweep', how: 'Tick all of a day’s habits, on 7 days.', unit: 'days', shape: 'hexagon', color: '#c9b6ff', deep: '#6636d0', mark: '7' },
  { key: 'tasks-50', name: '50 tasks', how: 'Finish 50 tasks.', unit: 'tasks', shape: 'flower', color: '#8fd9ff', deep: '#1d63b8', mark: '50' },
  { key: 'habits-30', name: '30 days of habits', how: 'Tick a habit on 30 days. They don’t have to be in a row.', unit: 'days', shape: 'octagon', color: '#ffd24a', deep: '#946200', mark: '30' },
  // For legends
  { key: 'tasks-100', name: '100 tasks', how: 'Finish 100 tasks.', unit: 'tasks', shape: 'diamond', color: '#8fe8dc', deep: '#0f766e', mark: '100' },
  { key: 'early-10', name: 'Sunrise crew', how: 'Finish something before 8 in the morning, on 10 days.', unit: 'mornings', shape: 'sun', color: '#ffd977', deep: '#c2570c', mark: '10' },
  { key: 'school-50', name: 'Homework legend', how: 'Finish 50 School tasks.', unit: 'School tasks', shape: 'shield', color: '#b9c2ff', deep: '#3730a3', mark: '50' },
  { key: 'home-50', name: 'House captain', how: 'Finish 50 Home tasks.', unit: 'Home tasks', shape: 'hexagon', color: '#ffb59e', deep: '#a83218', mark: '50' },
  { key: 'sweep-30', name: 'Spotless', how: 'Tick all of a day’s habits, on 30 days.', unit: 'days', shape: 'star', color: '#d3b8ff', deep: '#5b21b6', mark: '30' },
  { key: 'habits-100', name: '100 days of habits', how: 'Tick a habit on 100 days. They don’t have to be in a row.', unit: 'days', shape: 'diamond', color: '#9ff0c6', deep: '#0b6b4b', mark: '100' },
  { key: 'tasks-250', name: '250 tasks', how: 'Finish 250 tasks.', unit: 'tasks', shape: 'octagon', color: '#ffb3b8', deep: '#b01c33', mark: '250' },
  { key: 'level-10', name: 'Level 10', how: 'Reach level 10.', unit: 'XP', shape: 'round', color: '#c6b4ff', deep: '#4527a0', mark: '10' },
];

export const badgeOf = (key) => BADGES.find((b) => b.key === key) || null;

/** "4 of 10 tasks", or '' when the numbers aren't known. */
export const progressLine = (badge, progress) =>
  progress ? `${Math.min(progress.have, progress.need)} of ${progress.need} ${badge.unit}` : '';

const share = (p) => (p ? Math.min(1, p.have / p.need) : 0);

/** The badge that's closest to being earned, or null when they all are (or none are known yet). */
export function nextBadge(earned, progress, list = BADGES) {
  const left = list.filter((b) => !earned[b.key] && progress[b.key]);
  return left.reduce((best, b) => (best && share(progress[best.key]) >= share(progress[b.key]) ? best : b), null);
}

/** The badges the database knows about. Until SQL 0006 has been run, that's only the first eight. */
export const knownBadges = (progress) => BADGES.filter((b) => progress[b.key]);
