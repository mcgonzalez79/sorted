// Order for the Tasks list.
// To do: soonest due date first, undated tasks after dated ones, newest first among equals.
// Done: most recently finished first.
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
    return (b.created_at || '').localeCompare(a.created_at || '');
  });
}

/** Filter by status ("todo" or "done") and category key ("all" for every category). */
export function filterTasks(items, { status, category }) {
  return items.filter(
    (t) => !!t.done_at === (status === 'done') && (category === 'all' || t.category === category),
  );
}
