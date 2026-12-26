<script>
  // One task in the list. Tap the checkbox to finish it, tap the rest to edit,
  // or swipe left to delete (the screen offers Undo afterwards).
  import { categoryOf } from '../lib/categories.js';
  import { repeatLabel } from '../lib/habits.js';
  import { dueLabel, isLate, timeLabel } from '../lib/dates.js';

  // `action` is an optional extra button at the end of the row (Today's "Move to today").
  let { task, today, checked = false, onToggle, onEdit, onDelete, action } = $props();

  const SWIPE_DELETE = 110; // px to the left that counts as "delete"
  const TAP_SLOP = 8; // movement allowed before a tap becomes a drag

  let dx = $state(0);
  let dragging = $state(false);
  let leaving = $state(false);
  let start = null;

  const pending = $derived(String(task.id).startsWith('temp-'));
  // A habit counts as done once it's ticked today; it starts fresh the next day.
  const done = $derived(task.is_habit ? checked : !!task.done_at);
  const late = $derived(!done && !task.is_habit && isLate(task.due_date, today));
  const cat = $derived(categoryOf(task.category));
  const due = $derived([dueLabel(task.due_date, today), timeLabel(task.due_time)].filter(Boolean).join(' · '));

  function down(e) {
    if (pending || e.button > 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId, axis: null };
  }

  function move(e) {
    if (!start || e.pointerId !== start.id) return;
    const mx = e.clientX - start.x;
    const my = e.clientY - start.y;
    if (!start.axis) {
      if (Math.abs(mx) < TAP_SLOP && Math.abs(my) < TAP_SLOP) return;
      start.axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (start.axis === 'x') {
        dragging = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
    if (start.axis === 'x') dx = Math.min(0, mx);
  }

  function up(e) {
    if (!start || e.pointerId !== start.id) return;
    const wasDrag = start.axis !== null;
    start = null;
    dragging = false;
    if (dx <= -SWIPE_DELETE) {
      leaving = true;
      dx = -window.innerWidth;
      setTimeout(() => onDelete(task), 180);
    } else {
      dx = 0;
      if (!wasDrag && e.type === 'pointerup') onEdit(task);
    }
  }

  function key(e) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onDelete(task);
    }
  }
</script>

<li class="wrap" class:leaving>
  <div class="behind" aria-hidden="true" style:opacity={Math.min(1, -dx / SWIPE_DELETE)}>
    <svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
    Delete
  </div>
  <div
    class="row card"
    class:pending
    class:dragging
    style:transform="translateX({dx}px)"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
  >
    <button
      class="ck"
      class:done
      class:late
      type="button"
      disabled={pending}
      aria-label={(done ? 'Mark not done: ' : 'Mark done: ') + task.title}
      onpointerdown={(e) => e.stopPropagation()}
      onclick={() => onToggle(task)}
    >
      {#if done}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
      {/if}
    </button>
    <button
      class="body"
      type="button"
      disabled={pending}
      aria-label="Edit {task.title}"
      aria-keyshortcuts="Delete"
      onclick={(e) => e.detail === 0 && onEdit(task)}
      onkeydown={key}
    >
      <span class="title" class:done>
        {#if task.emoji}<span class="emoji" aria-hidden="true">{task.emoji}</span>{/if}{task.title}
      </span>
      {#if cat || late || due || task.is_habit}
        <span class="meta">
          {#if cat}<span class="tag" style:background={cat.color}>{cat.label.toUpperCase()}</span>{/if}
          {#if late}<span class="tag" style:background="var(--peach)">LATE</span>{/if}
          {#if task.is_habit}<span class="tag" style:background="var(--mint)">{repeatLabel(task.repeat_days)}</span>{/if}
          {#if due}<span class="due mono">{due}</span>{/if}
        </span>
      {/if}
    </button>
    {#if action}
      <!-- Only stops the row treating a press on the button as a tap or swipe. -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="action" onpointerdown={(e) => e.stopPropagation()}>{@render action(task)}</span>
    {/if}
  </div>
</li>

<style>
  .wrap {
    position: relative;
    list-style: none;
    transition: opacity 0.18s;
  }
  .wrap.leaving {
    opacity: 0;
  }
  .behind {
    position: absolute;
    inset: 0;
    border-radius: 18px;
    background: var(--peach);
    color: var(--on-pastel);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    padding: 0 20px;
    font: 700 13px var(--font-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .behind svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 12px;
    border-radius: 18px;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    transition: transform 0.2s ease;
  }
  .row.dragging {
    transition: none;
  }
  .row.pending {
    opacity: 0.6;
  }
  .ck {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    border: 2px solid var(--muted);
    background: transparent;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
  }
  /* A bigger invisible hit area so the 30px box is still a 48px target */
  .ck::before {
    content: '';
    position: absolute;
    inset: -9px;
  }
  .ck.late {
    border-color: var(--late);
  }
  .ck.done {
    border: 0;
    background: var(--mint);
  }
  .ck svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: var(--on-pastel);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .body {
    flex: 1;
    min-width: 0;
    min-height: 48px;
    border: 0;
    background: none;
    padding: 4px 4px;
    text-align: left;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: center;
    border-radius: 12px;
  }
  .title {
    font-size: 16px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .title.done {
    text-decoration: line-through;
    color: var(--muted);
  }
  .emoji {
    margin-right: 6px;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 5px;
  }
  .tag {
    padding: 2px 8px;
    border-radius: 6px;
    font: 700 11px var(--font-mono);
    letter-spacing: 0.02em;
    color: var(--on-pastel);
  }
  .action {
    flex: none;
    display: flex;
  }
  .due {
    font-size: 12px;
    color: var(--muted);
  }
  @media (prefers-reduced-motion: reduce) {
    .row,
    .wrap {
      transition: none;
    }
  }
</style>
