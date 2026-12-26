// Habits logic: which habits are due on a day, today's progress ring (milestone 4),
// and the streak and week grid (milestone 6).
// Pure functions so they can be unit tested without the browser.
import { addDays, daysFrom, fromIso, isoDay } from './dates.js';

// Weekday numbers as in repeat_days: 0 = Sunday ... 6 = Saturday. Weeks run Monday to Sunday.
export const WEEK = [1, 2, 3, 4, 5, 6, 0];
export const SCHOOL_DAYS = [1, 2, 3, 4, 5];
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const short = (d) => DAY_NAMES[d].slice(0, 3).toUpperCase();

export const RING = 2 * Math.PI * 34; // circumference of the ring (r = 34 in an 84px box)

/** All habits, whatever days they repeat on, oldest first, so the list keeps a steady order day to day. */
export function habitList(items) {
  return items
    .filter((t) => t.is_habit)
    .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
}

const sameDays = (a, b) => a.length === b.length && b.every((d) => a.includes(d));

/** Tidy picked weekdays for saving: in week order, or null when it's every day. */
export function cleanDays(days) {
  if (!days) return null;
  const list = WEEK.filter((d) => days.includes(d));
  return list.length === 0 || list.length === 7 ? null : list;
}

/** Which choice in the sheet a habit's days match: 'every', 'school' or 'pick'. */
export function repeatMode(days) {
  if (!days) return 'every';
  return sameDays(days, SCHOOL_DAYS) ? 'school' : 'pick';
}

/** "EVERY DAY", "SCHOOL DAYS", "WEEKENDS" or "MON · WED · FRI". */
export function repeatLabel(days) {
  if (!days) return 'EVERY DAY';
  if (sameDays(days, SCHOOL_DAYS)) return 'SCHOOL DAYS';
  if (sameDays(days, [0, 6])) return 'WEEKENDS';
  return WEEK.filter((d) => days.includes(d)).map(short).join(' · ');
}

/** Does this habit repeat on that day of the week? */
export const isDueOn = (habit, iso) => !habit.repeat_days || habit.repeat_days.includes(fromIso(iso).getDay());

/** The habits to tick on one day. */
export const habitsOn = (items, iso) => habitList(items).filter((h) => isDueOn(h, iso));

/** The first day after `today` that a habit comes back. */
export function nextDue(habit, today) {
  let day = addDays(today, 1);
  while (!isDueOn(habit, day)) day = addDays(day, 1);
  return day;
}

/** "tomorrow" or "Monday", for a day in the coming week. */
export const comingDay = (iso, today) => (daysFrom(today, iso) === 1 ? 'tomorrow' : DAY_NAMES[fromIso(iso).getDay()]);

/** When a habit that isn't due today is saved, say where it went; '' otherwise. */
export function savedNote(fields, today) {
  if (!fields.is_habit || isDueOn(fields, today)) return '';
  return `Saved. Back ${comingDay(nextDue(fields, today), today)}`;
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
    line = 'All sorted. They’ll be back fresh next time.';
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

/** The Monday that starts the week `iso` is in. */
export const weekStart = (iso) => addDays(iso, -((fromIso(iso).getDay() + 6) % 7));

const existedOn = (habit, iso) => !habit.created_at || isoDay(new Date(habit.created_at)) <= iso;

/**
 * This week, Monday to Sunday, for the grid. `checks` are the week's ticks ({ item_id, check_date }).
 * level is the share of that day's habits that got ticked (0 to 1). Ticks from habits that
 * were deleted since still count.
 */
export function weekGrid(items, checks, today) {
  const habits = habitList(items);
  const monday = weekStart(today);
  return WEEK.map((dow, k) => {
    const iso = addDays(monday, k);
    const ticks = checks.filter((c) => c.check_date === iso);
    const ticked = new Set(ticks.map((c) => c.item_id));
    const missing = habits.filter((h) => !ticked.has(h.id) && isDueOn(h, iso) && existedOn(h, iso)).length;
    const total = ticks.length + missing;
    return {
      iso,
      letter: DAY_NAMES[dow][0],
      name: DAY_NAMES[dow],
      done: ticks.length,
      total,
      level: total ? ticks.length / total : 0,
      today: iso === today,
      future: iso > today,
    };
  });
}

/** The latest day before `today` that had a habit to do, or null. */
function lastDueDay(items, today) {
  const habits = habitList(items);
  for (let n = 1; n <= 7; n++) {
    const day = addDays(today, -n);
    if (habits.some((h) => isDueOn(h, day) && existedOn(h, day))) return day;
  }
  return null;
}

/**
 * The gentle streak: how many days had at least one habit ticked. A missed day pauses it;
 * it never goes back to zero, and days with nothing due don't pause it.
 * - pastDays: days with a tick before today; lastDay: the latest of them
 * - tickedToday: whether anything is ticked today
 * bars is how many of the card's seven bars are filled; they start over after each full week.
 */
export function habitStreak(items, { pastDays, lastDay, tickedToday }, today) {
  const days = pastDays + (tickedToday ? 1 : 0);
  const due = habitsOn(items, today).length > 0;
  const missed = lastDueDay(items, today);
  const paused = !tickedToday && pastDays > 0 && !!missed && (!lastDay || lastDay < missed);
  let line;
  if (tickedToday) line = 'Today counts.';
  else if (paused) line = due ? 'Paused, not lost. Tick one to pick it up.' : 'Paused, not lost.';
  else if (!due) line = days ? 'Day off. Your streak is safe.' : 'Starts with your first tick.';
  else line = days ? 'Tick one to keep it going.' : 'Tick one to start.';
  return { days, paused, bars: days ? ((days - 1) % 7) + 1 : 0, label: `${days} ${days === 1 ? 'day' : 'days'}`, line };
}
