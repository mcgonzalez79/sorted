// Date helpers for due dates. Due dates are plain calendar days ("2026-12-25"),
// always read in the phone's local time zone, so "today" flips at local midnight.

const pad = (n) => String(n).padStart(2, '0');

/** The local calendar day of `date` as "YYYY-MM-DD". */
export function isoDay(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Turn "YYYY-MM-DD" into a local Date at midnight. */
export function fromIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "YYYY-MM-DD" plus `n` days. */
export function addDays(iso, n) {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return isoDay(d);
}

/** Whole days from `today` to `iso` (negative when it's in the past). */
export function daysFrom(today, iso) {
  return Math.round((fromIso(iso) - fromIso(today)) / 86400000);
}

/** True when a task that isn't done was due before today. */
export function isLate(due, today) {
  return !!due && due < today;
}

/**
 * Short label for a due date, as on the Tasks screen:
 * TODAY, TOMORROW, YESTERDAY, a weekday for the next six days ("FRI"),
 * "WAS THU" for the past week, otherwise a date ("DEC 25", or "DEC 25, 2027" in another year).
 */
export function dueLabel(due, today) {
  if (!due) return '';
  const diff = daysFrom(today, due);
  const d = fromIso(due);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'TOMORROW';
  if (diff === -1) return 'YESTERDAY';
  if (diff > 1 && diff < 7) return weekday;
  if (diff < -1 && diff > -7) return `WAS ${weekday}`;
  const sameYear = d.getFullYear() === fromIso(today).getFullYear();
  return d
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) })
    .toUpperCase();
}

/** Friendly button text for a picked date, e.g. "Fri, Dec 25". */
export function shortDate(iso) {
  return fromIso(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** "15:30:00" or "15:30" as "3:30 PM"; '' when there's no time. */
export function timeLabel(time) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Order two tasks due the same day: timed ones first, earliest first; untimed ("anytime") after. */
export function byTime(a, b) {
  const x = (a.due_time || '').slice(0, 5);
  const y = (b.due_time || '').slice(0, 5);
  if (x === y) return 0;
  if (!x) return 1;
  if (!y) return -1;
  return x < y ? -1 : 1;
}
