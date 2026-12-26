<script>
  // Tasks tab (milestone 2). Home.svelte loads the tasks and keeps `today` current.
  import AppHeader from '../components/AppHeader.svelte';
  import TaskRow from '../components/TaskRow.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import { CATEGORIES } from '../lib/categories.js';
  import { habitsOn, savedNote } from '../lib/habits.js';
  import { filterTasks, sortTasks } from '../lib/sortTasks.js';
  import { tasks, isCheckedToday, loadTasks, addTask, updateTask, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';
  import { toggleTask } from '../lib/celebrate.svelte.js';

  let { today } = $props();
  let status = $state('todo');
  let category = $state('all');
  let draft = $state('');
  let sheet;

  const isDone = (t) => (t.is_habit ? isCheckedToday(t) : !!t.done_at);
  // Habits only count on the days they repeat.
  const counted = $derived([...tasks.items.filter((t) => !t.is_habit), ...habitsOn(tasks.items, today)]);
  const left = $derived(counted.filter((t) => !isDone(t)).length);
  const doneCount = $derived(counted.length - left);
  const visible = $derived(sortTasks(filterTasks(tasks.items, { status, category, today }), status === 'done'));

  const chips = [{ key: 'all', label: 'All', color: 'var(--butter)' }, ...CATEGORIES];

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
    const note = savedNote(fields, today);
    if (note && !tasks.error) showToast({ text: note }, 2500);
  }

  const toggle = (task) => toggleTask(task, today);

  async function remove(task) {
    const deleted = await deleteTask(task.id);
    if (deleted) showToast({ text: 'Task deleted', undo: deleted }, 5000);
  }
</script>

<main class="screen">
  <AppHeader />

  <div class="pane stay">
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
  </div>

  <div class="pane">
    {#if !tasks.loaded && tasks.items.length === 0}
      <ul class="list" aria-busy={tasks.loading} aria-label="Loading tasks">
        {#each [1, 2, 3] as n (n)}<li class="ghost card"></li>{/each}
      </ul>
    {:else if visible.length === 0}
      {#if status === 'done'}
        <EmptyState tab="habits" title="Nothing finished yet." line="Tick a task off and it lands here." />
      {:else if tasks.items.length === 0 || category === 'all'}
        <EmptyState tab="tasks" title="Nothing on your plate!" line="Add something you want to get done." />
      {:else}
        <EmptyState tab="tasks" title="All clear in {chips.find((c) => c.key === category).label}." line="Nothing to do here right now." />
      {/if}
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
  </div>
</main>

<TaskSheet bind:this={sheet} {today} onSave={save} onDelete={remove} onClose={() => {}} />

<style>
  .screen {
    --gap: 14px;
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
    height: 44px; /* with the 4px frame, a 48px+ touch target */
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
  /* Room to show them all */
  @media (min-width: 700px) {
    .chips {
      flex-wrap: wrap;
      margin: 0;
      padding: 0;
    }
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
</style>
