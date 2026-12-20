import { supabase } from './supabase.js';

// The signed-in person's tasks (rows in `items` that aren't habits).
// Changes show on screen right away and roll back if Supabase says no.
export const tasks = $state({ items: [], loading: true, error: '' });

const COLUMNS = 'id, title, description, due_date, category, emoji, is_habit, done_at, created_at, updated_at';
const OFFLINE = "Couldn't save that. Check your connection and try again.";

function fail(error, rollback) {
  console.error(error);
  rollback?.();
  tasks.error = OFFLINE;
  return false;
}

export async function loadTasks() {
  tasks.loading = true;
  const { data, error } = await supabase
    .from('items')
    .select(COLUMNS)
    .eq('is_habit', false)
    .order('created_at', { ascending: false });
  tasks.loading = false;
  if (error) return fail(error);
  tasks.items = data;
  tasks.error = '';
  return true;
}

/** Trim the fields the sheet sends, turning blanks into nulls. */
function clean(fields) {
  const out = { ...fields };
  if ('title' in out) out.title = out.title.trim();
  if ('description' in out) out.description = out.description?.trim() || null;
  for (const k of ['due_date', 'category', 'emoji']) if (k in out) out[k] = out[k] || null;
  return out;
}

export async function addTask(fields) {
  const row = clean(fields);
  const temp = { id: `temp-${crypto.randomUUID()}`, description: null, due_date: null, category: null, emoji: null,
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

export function toggleDone(task) {
  return updateTask(task.id, { done_at: task.done_at ? null : new Date().toISOString() });
}

/** Delete a task. Returns the deleted row so it can be put back with restoreTask. */
export async function deleteTask(id) {
  const index = tasks.items.findIndex((t) => t.id === id);
  if (index === -1) return null;
  const row = tasks.items[index];
  tasks.items = tasks.items.filter((t) => t.id !== id);
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) {
    fail(error, () => tasks.items.splice(index, 0, row));
    return null;
  }
  tasks.error = '';
  return row;
}

/** Undo a delete: insert the same row again, with its original id and dates. */
export async function restoreTask(row) {
  tasks.items = [row, ...tasks.items];
  const { updated_at, ...insert } = row;
  const { error } = await supabase.from('items').insert(insert);
  if (error) return fail(error, () => (tasks.items = tasks.items.filter((t) => t.id !== row.id)));
  tasks.error = '';
  return true;
}

export function clearTasks() {
  tasks.items = [];
  tasks.loading = true;
  tasks.error = '';
}
