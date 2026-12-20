<script>
  // Tasks tab (milestone 2). Until the tab bar arrives in milestone 5, this is
  // the screen you land on after logging in.
  import { onMount } from 'svelte';
  import Logo from '../components/Logo.svelte';
  import TaskRow from '../components/TaskRow.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import { logOut } from '../lib/auth.svelte.js';
  import { CATEGORIES } from '../lib/categories.js';
  import { isoDay } from '../lib/dates.js';
  import { filterTasks, sortTasks } from '../lib/sortTasks.js';
  import { tasks, isCheckedToday, loadTasks, addTask, updateTask, toggleDone, deleteTask, restoreTask, clearTasks } from '../lib/tasks.svelte.js';

  let today = $state(isoDay());
  let status = $state('todo');
  let category = $state('all');
  let draft = $state('');
  let sheet;

  // Toast at the bottom: either "Deleted · Undo" or a quick cheer.
  let toast = $state(null); // { text, undo? }
  let toastTimer;

  const isDone = (t) => (t.is_habit ? isCheckedToday(t) : !!t.done_at);
  const left = $derived(tasks.items.filter((t) => !isDone(t)).length);
  const doneCount = $derived(tasks.items.length - left);
  const visible = $derived(sortTasks(filterTasks(tasks.items, { status, category }), status === 'done'));

  const chips = [{ key: 'all', label: 'All', color: 'var(--butter)' }, ...CATEGORIES];

  onMount(() => {
    loadTasks(today);
    // Coming back to the app (or past midnight): refresh "today" and the list.
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      today = isoDay();
      loadTasks(today);
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      clearTimeout(toastTimer);
      clearTasks();
    };
  });

  function showToast(t, ms) {
    clearTimeout(toastTimer);
    toast = t;
    toastTimer = setTimeout(() => (toast = null), ms);
  }

  async function quickAdd(e) {
    e.preventDefault();
    const title = draft.trim();
    if (!title) {
      openNew();
      return;
    }
    draft = '';
    status = 'todo';
    await addTask({ title, due_date: today, category: category === 'all' ? null : category });
  }

  function openNew() {
    sheet.open(null, { title: draft.trim(), due_date: today, category: category === 'all' ? null : category });
  }

  async function save(task, fields) {
    if (task) {
      await updateTask(task.id, fields);
    } else {
      draft = '';
      status = 'todo';
      await addTask(fields);
    }
  }

  async function toggle(task) {
    const finishing = !isDone(task);
    await toggleDone(task, today);
    if (finishing && !tasks.error) showToast({ text: 'NICE WORK' }, 1600);
  }

  async function remove(task) {
    const deleted = await deleteTask(task.id);
    if (deleted) showToast({ text: 'Task deleted', undo: deleted }, 5000);
  }

  async function undo() {
    const deleted = toast?.undo;
    clearTimeout(toastTimer);
    toast = null;
    if (deleted) await restoreTask(deleted, today);
  }
</script>

<main class="screen">
  <header class="top">
    <Logo size={26} />
    <button class="logout" type="button" onclick={logOut}>Log out</button>
  </header>

  <div class="title-row">
    <div>
      <p class="mono summary">{left} TO GO · {doneCount} DONE</p>
      <h1>Tasks</h1>
    </div>
    <div class="seg card" role="group" aria-label="Show">
      <button type="button" aria-pressed={status === 'todo'} onclick={() => (status = 'todo')}>To do</button>
      <button type="button" aria-pressed={status === 'done'} onclick={() => (status = 'done')}>Done</button>
    </div>
  </div>

  <form class="quick card" onsubmit={quickAdd}>
    <label class="sr-only" for="quick">New task</label>
    <input id="quick" bind:value={draft} placeholder="Add a task…" maxlength="200" autocomplete="off" enterkeyhint="done" />
    <button class="plus" type="button" aria-label="Add task with details" onclick={openNew}>+</button>
  </form>

  <div class="chips" role="group" aria-label="Category">
    {#each chips as c (c.key)}
      <button type="button" class="chip" aria-pressed={category === c.key} style:--on={c.color} onclick={() => (category = c.key)}
        >{c.label}</button
      >
    {/each}
  </div>

  {#if tasks.error}
    <p class="error" role="alert">
      {tasks.error}
      <button type="button" onclick={() => ((tasks.error = ''), loadTasks(today))}>Retry</button>
    </p>
  {/if}

  {#if tasks.loading && tasks.items.length === 0}
    <ul class="list" aria-busy="true" aria-label="Loading tasks">
      {#each [1, 2, 3] as n (n)}<li class="ghost card"></li>{/each}
    </ul>
  {:else if visible.length === 0}
    <div class="empty" class:done={status === 'done'}>
      {#if status === 'done'}
        <p class="big">Nothing finished yet.</p>
        <p>Tick a task off and it lands here.</p>
      {:else if tasks.items.length === 0 || category === 'all'}
        <p class="big">Nothing on your plate.</p>
        <p>Add something you want to get done.</p>
      {:else}
        <p class="big">All clear in {chips.find((c) => c.key === category).label}.</p>
        <p>Nothing to do here right now.</p>
      {/if}
    </div>
  {:else}
    <ul class="list">
      {#each visible as task (task.id)}
        <TaskRow {task} {today} checked={tasks.checkedToday.includes(task.id)} onToggle={toggle} onEdit={(t) => sheet.open(t)} onDelete={remove} />
      {/each}
    </ul>
    {#if status === 'todo'}
      <p class="hint">Tap a task to edit it. Swipe left to delete.</p>
    {/if}
  {/if}
</main>

{#if toast}
  <div class="toast mono" role="status">
    <span>{toast.text}</span>
    {#if toast.undo}<button type="button" onclick={undo}>Undo</button>{/if}
  </div>
{/if}

<TaskSheet bind:this={sheet} {today} onSave={save} onDelete={remove} onClose={() => {}} />

<style>
  .screen {
    max-width: 520px;
    margin: 0 auto;
    min-height: 100dvh;
    padding: calc(16px + env(safe-area-inset-top)) 20px calc(110px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .logout {
    min-height: 44px;
    padding: 0 12px;
    border: 0;
    background: none;
    color: var(--muted);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
  }
  .title-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }
  .summary {
    margin: 0;
    font-size: 13px;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  h1 {
    margin: 2px 0 0;
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.05;
  }
  .seg {
    display: flex;
    padding: 4px;
    border-radius: 14px;
  }
  .seg button {
    height: 40px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--muted);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .seg button[aria-pressed='true'] {
    background: var(--blue);
    color: var(--on-pastel);
  }
  .quick {
    display: flex;
    gap: 8px;
    padding: 6px;
    border-radius: 18px;
  }
  .quick input {
    flex: 1;
    min-width: 0;
    height: 48px;
    border: 0;
    outline: none;
    background: transparent;
    padding: 0 10px;
    font-size: 16px;
    font-weight: 500;
  }
  .quick input::placeholder {
    color: var(--muted);
  }
  .plus {
    flex: none;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 14px;
    background: var(--blue);
    color: var(--on-pastel);
    font-size: 28px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
  }
  .chips {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    margin: 0 -20px;
    padding: 0 20px 2px;
    scrollbar-width: none;
  }
  .chips::-webkit-scrollbar {
    display: none;
  }
  .chip {
    flex: none;
    height: 44px;
    padding: 0 16px;
    border-radius: 12px;
    border: 1.5px solid var(--line);
    background: var(--card);
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: transparent;
    background: var(--on);
    color: var(--on-pastel);
  }
  .list {
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ghost {
    height: 68px;
    border-radius: 18px;
    opacity: 0.6;
    list-style: none;
  }
  .empty {
    margin-top: 6px;
    padding: 24px 20px;
    border-radius: 22px;
    background: var(--blue);
    color: var(--on-pastel);
  }
  .empty.done {
    background: var(--mint);
  }
  .empty p {
    margin: 4px 0 0;
    font-size: 15px;
    font-weight: 500;
  }
  .empty .big {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
  }
  .hint {
    margin: 4px 0 0;
    text-align: center;
    font-size: 13px;
    color: var(--muted);
  }
  .error {
    margin: 0;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--peach);
    color: var(--on-pastel);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: space-between;
  }
  .error button {
    min-height: 40px;
    padding: 0 12px;
    border: 0;
    border-radius: 10px;
    background: var(--on-pastel);
    color: #fff;
    font-weight: 700;
    cursor: pointer;
  }
  .toast {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(24px + env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 6px 6px 20px;
    min-height: 48px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--bg);
    font-size: 14px;
    font-weight: 700;
    white-space: nowrap;
    z-index: 5;
  }
  .toast:not(:has(button)) {
    padding-right: 20px;
  }
  :global([data-theme='dark']) .toast {
    background: var(--mint);
    color: var(--on-pastel);
  }
  :global([data-theme='dark']) .toast button {
    background: var(--on-pastel);
    color: var(--mint);
  }
  .toast button {
    min-height: 40px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: var(--butter);
    color: var(--on-pastel);
    font: 700 14px var(--font-mono);
    cursor: pointer;
  }
</style>
