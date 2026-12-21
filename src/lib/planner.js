// Planner logic (milestone 3): the week strip and the grouped list.
// Pure functions so they can be unit tested without the browser.
import { addDays, byTime, daysFrom, fromIso, timeLabel } from './dates.js';
import { categoryOf } from './categories.js';

const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTH = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

/** Items the Planner shows: dated, not every-day, not done. */
export function plannable(items) {
  return items.filter((t) => t.due_date && !t.is_habit && !t.done_at);
}

/** "SUN 20" */
export function dayTag(iso) {
  const d = fromIso(iso);
  return `${DOW[d.getDay()]} ${d.getDate()}`;
}

/** "DEC 21–27", or "DEC 29–JAN 4" across months. */
export function rangeTag(from, to) {
  const a = fromIso(from);
  const b = fromIso(to);
  const left = `${MON[a.getMonth()]} ${a.getDate()}`;
  return a.getMonth() === b.getMonth() ? `${left}–${b.getDate()}` : `${left}–${MON[b.getMonth()]} ${b.getDate()}`;
}

/** "DECEMBER 2026" for the header. */
export function monthTag(iso) {
  const d = fromIso(iso);
  return `${MONTH[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * The seven days of the week strip, starting two days before `start`
 * (so yesterday and the day before stay in view), each with the colour
 * of the first thing due that day for its dot.
 */
export function weekStrip(start, items) {
  const due = plannable(items);
  return Array.from({ length: 7 }, (_, k) => {
    const iso = addDays(start, k - 2);
    const d = fromIso(iso);
    const first = due.find((t) => t.due_date === iso);
    return {
      iso,
      dow: DOW[d.getDay()],
      num: d.getDate(),
      count: due.filter((t) => t.due_date === iso).length,
      dot: first ? categoryOf(first.category)?.color || 'var(--lavender)' : null,
    };
  });
}

/**
 * Label in the left column of a Planner row. Today and tomorrow (their group
 * already names the day) show the time, or ANYTIME; other days show the day.
 */
export function whenLabel(iso, today, time = null) {
  if (!iso) return 'NO DATE';
  const diff = daysFrom(today, iso);
  const d = fromIso(iso);
  if (diff === 0 || diff === 1) return timeLabel(time) || 'ANYTIME';
  if (diff < 0 && diff > -7) return `WAS ${DOW[d.getDay()]}`;
  if (diff > 1 && diff < 7) return DOW[d.getDay()];
  const label = `${MON[d.getMonth()]} ${d.getDate()}`;
  return d.getFullYear() === fromIso(today).getFullYear() ? label : `${label} ’${String(d.getFullYear()).slice(2)}`;
}

const byDue = (a, b) =>
  a.due_date === b.due_date
    ? byTime(a, b) || (a.created_at || '').localeCompare(b.created_at || '')
    : a.due_date < b.due_date
      ? -1
      : 1;

const byNewest = (a, b) => (b.created_at || '').localeCompare(a.created_at || '');

/**
 * Group the Planner's items: Overdue, Today, Tomorrow, This week (the five
 * days after tomorrow), Later, and No date (open tasks without a due date,
 * so they can be given one). Empty groups are left out, except Today.
 */
export function groupItems(items, today) {
  const tomorrow = addDays(today, 1);
  const weekEnd = addDays(today, 6);
  const list = plannable(items).sort(byDue);
  const groups = [
    { key: 'overdue', name: 'Overdue', sub: '', late: true, items: list.filter((t) => t.due_date < today) },
    { key: 'today', name: 'Today', sub: dayTag(today), items: list.filter((t) => t.due_date === today) },
    { key: 'tomorrow', name: 'Tomorrow', sub: dayTag(tomorrow), items: list.filter((t) => t.due_date === tomorrow) },
    {
      key: 'week',
      name: 'This week',
      sub: rangeTag(addDays(today, 2), weekEnd),
      items: list.filter((t) => t.due_date > tomorrow && t.due_date <= weekEnd),
    },
    { key: 'later', name: 'Later', sub: '', items: list.filter((t) => t.due_date > weekEnd) },
    {
      key: 'nodate',
      name: 'No date',
      sub: 'TAP ONE TO GIVE IT A DAY',
      undated: true,
      items: items.filter((t) => !t.due_date && !t.is_habit && !t.done_at).sort(byNewest),
    },
  ];
  return groups.filter((g) => g.items.length > 0 || g.key === 'today');
}

/** Items due on one day, for when a day in the strip is picked. */
export function itemsOn(items, iso) {
  return plannable(items)
    .filter((t) => t.due_date === iso)
    .sort(byDue);
}
