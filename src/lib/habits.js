// Habits logic (milestone 4): today's every-day checklist and its progress ring.
// Pure functions so they can be unit tested without the browser.

export const RING = 2 * Math.PI * 34; // circumference of the ring (r = 34 in an 84px box)

/** Every-day tasks, oldest first, so the list keeps a steady order day to day. */
export function habitList(items) {
  return items
    .filter((t) => t.is_habit)
    .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
}

/** Progress for today: counts, how far round the ring is filled, and the card's words. */
export function habitProgress(habits, checkedIds) {
  const checked = new Set(checkedIds);
  const total = habits.length;
  const done = habits.filter((h) => checked.has(h.id)).length;
  const left = total - done;
  const share = total ? done / total : 0;
  let title, line;
  if (total === 0) {
    title = 'No habits yet.';
    line = 'Add something you want to do every day.';
  } else if (left === 0) {
    title = 'You crushed today’s habits.';
    line = 'All sorted. They come back fresh tomorrow.';
  } else if (done === 0) {
    title = 'Fresh start.';
    line = `${total} ${total === 1 ? 'habit' : 'habits'} to tick today.`;
  } else {
    title = 'Growing strong.';
    line = `${left} ${left === 1 ? 'habit' : 'habits'} left today. Keep going.`;
  }
  return { total, done, left, allDone: total > 0 && left === 0, offset: RING * (1 - share), title, line };
}

/** Milliseconds from `now` until the next local midnight (when today's ticks reset). */
export function msUntilMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next - now;
}
