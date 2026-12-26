import { supabase } from './supabase.js';
import { cleanDays, weekStart } from './habits.js';

// The signed-in person's tasks (rows in `items`). Habits have is_habit = true, and repeat_days
// when they aren't every day. They never get a done_at; instead each day's tick is a row in
// habit_checks, so they start fresh every morning. For `day` (today) this keeps:
// - checkedToday: ids of the habits ticked today (null for one that was deleted since)
// - weekChecks: ticks from earlier this week, for the week grid
// - pastDays, lastDay: how many days before today had a tick, and the latest, for the streak
// `loaded` turns true after the first good load; until then a list isn't known to be empty.
// Changes show on screen right away and roll back if Supabase says no.
export const tasks = $state({ items: [], day: '', checkedToday: [], weekChecks: [], pastDays: 0, lastDay: null, loading: true, loaded: false, error: '' });

const COLUMNS = 'id, title, description, due_date, due_time, category, emoji, is_habit, repeat_days, done_at, created_at, updated_at';
const OFFLINE = "Couldn't save that. Check your connection and try again.";
const NOT_LOADED = "Couldn't load your lists. Nothing is lost. Check your connection and try again.";

function fail(error, rollback, message = OFFLINE) {
  console.error(error);
  rollback?.();
  tasks.error = message;
  return false;
}

let loads = 0; // only the newest load may fill the list (an old day's answer can arrive late)

export async function loadTasks(today) {
  const mine = ++loads;
  tasks.loading = true;
  const [items, checks, days] = await Promise.all([
    supabase.from('items').select(COLUMNS).order('created_at', { ascending: false }),
    supabase.from('habit_checks').select('item_id, check_date').gte('check_date', weekStart(today)).lte('check_date', today),
    supabase.from('habit_days').select('check_date', { count: 'exact' }).lt('check_date', today).order('check_date', { ascending: false }).limit(1),
  ]);
  if (mine !== loads) return true;
  tasks.loading = false;
  const error = items.error || checks.error || days.error;
  if (error) return fail(error, null, NOT_LOADED);
  tasks.loaded = true;
  tasks.items = items.data;
  tasks.day = today;
  tasks.checkedToday = checks.data.filter((c) => c.check_date === today).map((c) => c.item_id);
  tasks.weekChecks = checks.data.filter((c) => c.check_date < today);
  tasks.pastDays = days.count ?? 0;
  tasks.lastDay = days.data[0]?.check_date ?? null;
  tasks.error = '';
  return true;
}

/** This week's ticks, today's included. */
export const allWeekChecks = () => [...tasks.weekChecks, ...tasks.checkedToday.map((id) => ({ item_id: id, check_date: tasks.day }))];

export const isCheckedToday = (task) => tasks.checkedToday.includes(task.id);

/** Tick or untick a habit for today. */
async function toggleHabit(task, today) {
  const was = isCheckedToday(task);
  const undo = () =>
    (tasks.checkedToday = was ? [...tasks.checkedToday, task.id] : tasks.checkedToday.filter((id) => id !== task.id));
  tasks.checkedToday = was ? tasks.checkedToday.filter((id) => id !== task.id) : [...tasks.checkedToday, task.id];
  const { error } = was
    ? await supabase.from('habit_checks').delete().eq('item_id', task.id).eq('check_date', today)
    : await supabase.from('habit_checks').insert({ item_id: task.id, check_date: today });
  if (error) return fail(error, undo);
  tasks.error = '';
  return true;
}

/** Trim the fields the sheet sends, turning blanks into nulls. */
function clean(fields) {
  const out = { ...fields };
  if ('title' in out) out.title = out.title.trim();
  if ('description' in out) out.description = out.description?.trim() || null;
  for (const k of ['due_date', 'due_time', 'category', 'emoji']) if (k in out) out[k] = out[k] || null;
  if ('due_date' in out && !out.due_date) out.due_time = null; // a time needs a day
  if (out.is_habit) {
    out.due_date = null; // every day has no single due date
    out.due_time = null;
    out.done_at = null;
    out.repeat_days = cleanDays(out.repeat_days);
  } else if ('is_habit' in out) out.repeat_days = null;
  return out;
}

export async function addTask(fields) {
  const row = clean(fields);
  const temp = { id: `temp-${crypto.randomUUID()}`, description: null, due_date: null, due_time: null, category: null, emoji: null,
    is_habit: false, repeat_days: null, done_at: null, created_at: new Date().toISOString(), ...row };
  tasks.items = [temp, ...tasks.items];
  const { data, error } = await supabase.from('items').insert(row).select(COLUMNS).single();
  if (error) return fail(error, () => (tasks.items = tasks.items.filter((t) => t.id !== temp.id)));
  tasks.items = tasks.items.map((t) => (t.id === temp.id ? data : t));
  tasks.error = '';
  return true;
}

export async function updateTask(id, fields) {
  const before = tasks.items.find((t) => t.id === id);
  if (!before) return false;
  const changes = clean(fields);
  tasks.items = tasks.items.map((t) => (t.id === id ? { ...t, ...changes } : t));
  const { data, error } = await supabase.from('items').update(changes).eq('id', id).select(COLUMNS).single();
  if (error) return fail(error, () => (tasks.items = tasks.items.map((t) => (t.id === id ? before : t))));
  tasks.items = tasks.items.map((t) => (t.id === id ? data : t));
  tasks.error = '';
  return true;
}

export function toggleDone(task, today) {
  if (task.is_habit) return toggleHabit(task, today);
  return updateTask(task.id, { done_at: task.done_at ? null : new Date().toISOString() });
}

/**
 * Delete a task. Returns what restoreTask needs to put it back.
 * A habit's ticks stay (here and in the database), so the streak doesn't shrink.
 */
export async function deleteTask(id) {
  const index = tasks.items.findIndex((t) => t.id === id);
  if (index === -1) return null;
  const row = tasks.items[index];
  const checked = isCheckedToday(row);
  tasks.items = tasks.items.filter((t) => t.id !== id);
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) {
    fail(error, () => tasks.items.splice(index, 0, row));
    return null;
  }
  tasks.error = '';
  const days = tasks.weekChecks.filter((c) => c.item_id === id).map((c) => c.check_date);
  return { row, checked, days };
}

/** Undo a delete: insert the same row again, with its original id and dates (and this week's ticks). */
export async function restoreTask({ row, checked, days = [] }, today) {
  tasks.items = [row, ...tasks.items];
  const { updated_at, ...insert } = row;
  const { error } = await supabase.from('items').insert(insert);
  if (error) return fail(error, () => (tasks.items = tasks.items.filter((t) => t.id !== row.id)));
  const dates = checked ? [...days, today] : days;
  if (dates.length) {
    const res = await supabase.from('habit_checks').insert(dates.map((d) => ({ item_id: row.id, check_date: d })));
    if (res.error) return fail(res.error);
    if (checked && !isCheckedToday(row)) tasks.checkedToday = [...tasks.checkedToday, row.id];
  }
  tasks.error = '';
  return true;
}

/** A new day has started: every-day ticks go back to empty straight away, before the reload. */
export function startNewDay(today) {
  if (tasks.checkedToday.length) {
    tasks.weekChecks = allWeekChecks();
    tasks.pastDays += 1;
    tasks.lastDay = tasks.day;
  }
  tasks.day = today;
  tasks.checkedToday = [];
  return loadTasks(today);
}

export function clearTasks() {
  loads++;
  tasks.items = [];
  tasks.checkedToday = [];
  tasks.weekChecks = [];
  tasks.pastDays = 0;
  tasks.lastDay = null;
  tasks.loading = true;
  tasks.loaded = false;
  tasks.error = '';
}
