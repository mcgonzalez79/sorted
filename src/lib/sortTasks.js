// Order for the Tasks list.
// To do: soonest due date first (then by time, timed before anytime), undated tasks after dated ones,
// newest first among equals.
// Done: most recently finished first.
import { byTime } from './dates.js';
import { isDueOn } from './habits.js';

export function sortTasks(items, showDone) {
  const list = [...items];
  if (showDone) {
    return list.sort((a, b) => (b.done_at || '').localeCompare(a.done_at || ''));
  }
  return list.sort((a, b) => {
    if (a.due_date !== b.due_date) {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return a.due_date < b.due_date ? -1 : 1;
    }
    const t = byTime(a, b);
    if (t) return t;
    return (b.created_at || '').localeCompare(a.created_at || '');
  });
}

/**
 * Filter by status ("todo" or "done") and category key ("all" for every category).
 * Habits stay in To do on the days they repeat (ticked or not), and are left out on other days.
 */
export function filterTasks(items, { status, category, today }) {
  return items.filter((t) => {
    if (t.is_habit && !isDueOn(t, today)) return false;
    const inDone = !t.is_habit && !!t.done_at;
    return inDone === (status === 'done') && (category === 'all' || t.category === category);
  });
}
