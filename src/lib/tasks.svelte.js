import { supabase } from './supabase.js';

// The signed-in person's tasks (rows in `items`). "Every day" tasks have is_habit = true:
// they never get a done_at; instead each day's tick is a row in habit_checks, so they
// start fresh every morning. `checkedToday` holds the ids of every-day tasks ticked today.
// Changes show on screen right away and roll back if Supabase says no.
export const tasks = $state({ items: [], checkedToday: [], loading: true, error: '' });

const COLUMNS = 'id, title, description, due_date, due_time, category, emoji, is_habit, done_at, created_at, updated_at';
const OFFLINE = "Couldn't save that. Check your connection and try again.";

function fail(error, rollback) {
  console.error(error);
  rollback?.();
  tasks.error = OFFLINE;
  return false;
}

let loads = 0; // only the newest load may fill the list (an old day's answer can arrive late)

export async function loadTasks(today) {
  const mine = ++loads;
  tasks.loading = true;
  const [items, checks] = await Promise.all([
    supabase.from('items').select(COLUMNS).order('created_at', { ascending: false }),
    supabase.from('habit_checks').select('item_id').eq('check_date', today),
  ]);
  if (mine !== loads) return true;
  tasks.loading = false;
  if (items.error || checks.error) return fail(items.error || checks.error);
  tasks.items = items.data;
  tasks.checkedToday = checks.data.map((c) => c.item_id);
  tasks.error = '';
  return true;
}

export const isCheckedToday = (task) => tasks.checkedToday.includes(task.id);

/** Tick or untick an every-day task for today. */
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
  }
  return out;
}

export async function addTask(fields) {
  const row = clean(fields);
  const temp = { id: `temp-${crypto.randomUUID()}`, description: null, due_date: null, due_time: null, category: null, emoji: null,
    is_habit: false, done_at: null, created_at: new Date().toISOString(), ...row };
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

/** Delete a task. Returns what restoreTask needs to put it back. */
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
  return { row, checked };
}

/** Undo a delete: insert the same row again, with its original id and dates (and today's tick). */
export async function restoreTask({ row, checked }, today) {
  tasks.items = [row, ...tasks.items];
  const { updated_at, ...insert } = row;
  const { error } = await supabase.from('items').insert(insert);
  if (error) return fail(error, () => (tasks.items = tasks.items.filter((t) => t.id !== row.id)));
  if (checked) {
    const res = await supabase.from('habit_checks').insert({ item_id: row.id, check_date: today });
    if (!res.error) tasks.checkedToday = [...tasks.checkedToday, row.id];
  }
  tasks.error = '';
  return true;
}

/** A new day has started: every-day ticks go back to empty straight away, before the reload. */
export function startNewDay(today) {
  tasks.checkedToday = [];
  return loadTasks(today);
}

export function clearTasks() {
  loads++;
  tasks.items = [];
  tasks.checkedToday = [];
  tasks.loading = true;
  tasks.error = '';
}
