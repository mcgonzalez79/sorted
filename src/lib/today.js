// Today screen logic (milestone 5). Pure functions so they can be unit tested.
import { isoDay } from './dates.js';

/** The local day a task was finished, or null. */
const doneDay = (t) => (t.done_at ? isoDay(new Date(t.done_at)) : null);

/**
 * What's on today's plate (every-day tasks aside):
 * - late: not done, due before today (oldest first)
 * - due: not done, due today (newest first)
 * - done: due today or earlier and finished today (most recent first)
 */
export function todayTasks(items, today) {
  const late = [];
  const due = [];
  const done = [];
  for (const t of items) {
    if (t.is_habit || !t.due_date || t.due_date > today) continue;
    if (t.done_at) {
      if (doneDay(t) === today) done.push(t);
    } else if (t.due_date < today) late.push(t);
    else due.push(t);
  }
  late.sort((a, b) => (a.due_date < b.due_date ? -1 : a.due_date > b.due_date ? 1 : 0));
  due.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  done.sort((a, b) => (b.done_at || '').localeCompare(a.done_at || ''));
  return { late, due, done };
}

/** Today's progress across tasks and habits: counts, and the words for the headline. */
export function todayProgress({ late, due, done }, habits, checkedIds) {
  const checked = new Set(checkedIds);
  const habitsDone = habits.filter((h) => checked.has(h.id)).length;
  const total = late.length + due.length + done.length + habits.length;
  const finished = done.length + habitsDone;
  const left = total - finished;
  let headline;
  if (total === 0) headline = 'A free day.';
  else if (left === 0) headline = 'All sorted for today.';
  else headline = `${left} ${left === 1 ? 'thing' : 'things'} left today.`;
  return { total, finished, left, headline };
}

/** A friendly hello that changes through the day. */
export function greeting(name, now = new Date()) {
  const h = now.getHours();
  const hi = h < 5 ? 'Up late' : h < 12 ? 'Morning' : h < 17 ? 'What’s up' : 'Evening';
  return name ? `${hi}, ${name}.` : `${hi}.`;
}

/** "SAT · DEC 19" for the top of the screen. */
export function dayTag(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const wd = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const md = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  return `${wd} · ${md}`;
}

/** First name to greet: the part of the email before the @ (and before any dot), capitalised. */
export function firstName(email = '') {
  const part = (email.split('@')[0] || '').split(/[._+-]/)[0];
  return part ? part[0].toUpperCase() + part.slice(1) : '';
}
