<script>
  // Planner tab (milestone 3), as in the Style 1 design: a week strip on top and
  // dated tasks grouped into Overdue, Today, Tomorrow, This week and Later.
  // Tap a day in the strip to see just that day; tap a task to edit it.
  import Logo from '../components/Logo.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import { logOut } from '../lib/auth.svelte.js';
  import { categoryOf } from '../lib/categories.js';
  import { shortDate } from '../lib/dates.js';
  import { habitList, habitProgress } from '../lib/habits.js';
  import { goTo } from '../lib/tab.svelte.js';
  import { groupItems, itemsOn, monthTag, weekStrip, whenLabel } from '../lib/planner.js';
  import { tasks, loadTasks, addTask, updateTask, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';

  let { today } = $props();
  let picked = $state(null); // a day picked in the strip, or null for the full list
  let closed = $state({ nodate: true }); // group key -> folded (No date starts folded)
  let sheet;

  const day = $derived(picked && picked !== today ? picked : null);
  const strip = $derived(weekStrip(today, tasks.items));
  const groups = $derived(groupItems(tasks.items, today));
  const dayItems = $derived(day ? itemsOn(tasks.items, day) : []);
  const anyDated = $derived(groups.some((g) => !g.undated && g.items.length > 0));
  // Every-day tasks live on the Habits tab, so the Planner points to them instead.
  const habits = $derived(habitProgress(habitList(tasks.items), tasks.checkedToday));
  const shownGroups = $derived(anyDated ? groups : groups.filter((g) => g.undated));

  function pick(iso) {
    picked = iso === today || iso === picked ? null : iso;
  }

  async function save(task, fields) {
    if (task) await updateTask(task.id, fields);
    else await addTask(fields);
  }

  async function remove(task) {
    const deleted = await deleteTask(task.id);
    if (deleted) showToast({ text: 'Task deleted', undo: deleted }, 5000);
  }

  const tagColor = (t, late) => (late ? 'var(--peach)' : categoryOf(t.category)?.color || 'var(--lavender)');
  const tagText = (t) => categoryOf(t.category)?.label.toUpperCase() || 'NO CATEGORY';
</script>

{#snippet row(t, late)}
  <li>
    <button type="button" class="item card" class:late onclick={() => sheet.open(t)}>
      <span class="when mono">{whenLabel(t.due_date, today)}</span>
      <span class="body">
        <span class="title">{#if t.emoji}<span class="emoji" aria-hidden="true">{t.emoji}</span>{/if}{t.title}</span>
        <span><span class="tag mono" style:background={tagColor(t, late)}>{late ? 'LATE · ' : ''}{tagText(t)}</span></span>
      </span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
  </li>
{/snippet}

<main class="screen">
  <header class="top">
    <Logo size={26} />
    <button class="logout" type="button" onclick={logOut}>Log out</button>
  </header>

  <div>
    <p class="mono month">{monthTag(day || today)}</p>
    <h1>Planner</h1>
  </div>

  <div class="strip" role="group" aria-label="Week">
    {#each strip as d (d.iso)}
      {@const on = (day || today) === d.iso}
      <button
        type="button"
        class="day"
        class:on
        class:today={d.iso === today}
        aria-pressed={on}
        aria-label="{shortDate(d.iso)}{d.iso === today ? ', today' : ''}, {d.count === 0 ? 'nothing due' : `${d.count} due`}"
        onclick={() => pick(d.iso)}
      >
        <span class="mono dow">{d.dow}</span>
        <span class="num">{d.num}</span>
        <span class="dot" style:background={d.dot ? (on ? 'var(--on-pastel)' : d.dot) : 'transparent'}></span>
      </button>
    {/each}
  </div>

  {#if tasks.error}
    <p class="error" role="alert">
      {tasks.error}
      <button type="button" onclick={() => ((tasks.error = ''), loadTasks(today))}>Retry</button>
    </p>
  {/if}

  {#if !day && habits.total > 0}
    <button type="button" class="habits card" class:all={habits.allDone} onclick={() => goTo('habits')}>
      <span class="hcount mono">{habits.done}/{habits.total}</span>
      <span class="body">
        <span class="title">{habits.allDone ? 'Habits all done today' : 'Don’t forget your habits'}</span>
        <span class="hsub">{habits.allDone ? 'Nice work. See you tomorrow.' : `${habits.left} of ${habits.total} left today. Tap to tick them off.`}</span>
      </span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
  {/if}

  {#if tasks.loading && tasks.items.length === 0}
    <ul class="list" aria-busy="true" aria-label="Loading planner">
      {#each [1, 2, 3] as n (n)}<li class="ghost card"></li>{/each}
    </ul>
  {:else if day}
    <section class="group">
      <div class="group-head static">
        <h2>{shortDate(day)}</h2>
        <span class="tag mono" style:background="var(--lavender)">{dayItems.length}</span>
      </div>
      {#if dayItems.length}
        <ul class="list">
          {#each dayItems as t (t.id)}{@render row(t, day < today)}{/each}
        </ul>
      {:else}
        <div class="empty">
          <p class="big">Nothing due {shortDate(day)}.</p>
          <p>A free day. Want to plan something?</p>
        </div>
      {/if}
      <div class="actions">
        <button type="button" class="pill add" onclick={() => sheet.open(null, { due_date: day })}>+ Add for {shortDate(day)}</button>
        <button type="button" class="pill" onclick={() => (picked = null)}>Show everything</button>
      </div>
    </section>
  {:else}
    {#if !anyDated}
      <div class="empty">
        <p class="big">Your week is wide open.</p>
        <p>Give a task a due date and it lands here.</p>
        <button type="button" class="pill add solid" onclick={() => sheet.open(null, { due_date: today })}>+ Add a task</button>
      </div>
    {/if}
    {#each shownGroups as g (g.key)}
      {@const open = !closed[g.key]}
      <section class="group">
        <button
          type="button"
          class="group-head"
          aria-expanded={open}
          onclick={() => (closed = { ...closed, [g.key]: open })}
        >
          <h2>{g.name}</h2>
          <span class="mono sub">{g.sub}</span>
          <span class="tag mono" style:background={g.late ? 'var(--peach)' : g.undated ? 'var(--butter)' : 'var(--lavender)'}>{g.items.length}</span>
          <span class="arrow" aria-hidden="true">{open ? '▾' : '▸'}</span>
        </button>
        {#if open}
          {#if g.items.length}
            <ul class="list">
              {#each g.items as t (t.id)}{@render row(t, !!g.late)}{/each}
            </ul>
          {:else}
            <p class="none">Nothing due today. Enjoy it.</p>
          {/if}
        {/if}
      </section>
    {/each}
    {#if anyDated}<p class="done mono">THAT’S EVERYTHING. FUTURE YOU SAYS THANKS.</p>{/if}
  {/if}

</main>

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
  .month {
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
  .strip {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
  }
  .day {
    height: 68px;
    border: 0;
    border-radius: 16px;
    padding: 0;
    background: var(--card);
    box-shadow: var(--card-shadow);
    color: var(--ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    cursor: pointer;
  }
  .day.today:not(.on) {
    box-shadow: inset 0 0 0 2px var(--lavender);
  }
  .day.on {
    background: var(--lavender);
    color: var(--on-pastel);
    box-shadow: none;
  }
  .dow {
    font-size: 11px;
    font-weight: 700;
    opacity: 0.8;
  }
  .num {
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .group-head {
    min-height: 44px;
    border: 0;
    background: transparent;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 2px;
    cursor: pointer;
    text-align: left;
    color: var(--ink);
    border-radius: 12px;
  }
  .group-head.static {
    cursor: default;
  }
  .group-head h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    flex: none;
  }
  .group-head.static h2 {
    flex: 1;
  }
  .sub {
    flex: 1;
    font-size: 12px;
    color: var(--muted);
  }
  .arrow {
    width: 14px;
    font-size: 14px;
    color: var(--muted);
  }
  .tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--on-pastel);
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .item {
    width: 100%;
    min-height: 64px;
    border: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border-radius: 18px;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .item.late {
    outline: 1.5px dashed var(--late);
    outline-offset: -1.5px;
  }
  .when {
    width: 60px;
    flex: none;
    font-size: 12px;
    font-weight: 700;
    color: var(--muted);
  }
  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .title {
    font-size: 16px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .emoji {
    margin-right: 6px;
  }
  .chev {
    font-size: 18px;
    color: var(--muted);
  }
  .habits {
    width: 100%;
    min-height: 64px;
    border: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border-radius: 18px;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .habits.all {
    background: var(--mint);
    box-shadow: none;
    color: var(--on-pastel);
  }
  .hcount {
    flex: none;
    min-width: 48px;
    height: 40px;
    padding: 0 8px;
    box-sizing: border-box;
    border-radius: 12px;
    background: var(--mint);
    color: var(--on-pastel);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
  }
  .habits.all .hcount {
    background: var(--on-pastel);
    color: var(--mint);
  }
  .hsub {
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
  }
  .habits.all .hsub,
  .habits.all .chev {
    color: var(--on-pastel);
  }
  .none {
    margin: 0;
    padding: 12px 14px;
    border-radius: 16px;
    border: 1.5px dashed var(--line);
    color: var(--muted);
    font-size: 14px;
    font-weight: 500;
  }
  .done {
    margin: 6px 0 0;
    padding: 14px;
    border-radius: 16px;
    text-align: center;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    border: 1.5px dashed var(--dash);
    color: var(--muted);
  }
  .empty {
    padding: 24px 20px;
    border-radius: 22px;
    background: var(--lavender);
    color: var(--on-pastel);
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
  .actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pill {
    min-height: 48px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: var(--card);
    color: var(--ink);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .pill.add {
    border-color: transparent;
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .pill.solid {
    margin-top: 14px;
    background: var(--on-pastel);
    color: #fff;
  }
  .ghost {
    height: 64px;
    border-radius: 18px;
    opacity: 0.6;
    list-style: none;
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
