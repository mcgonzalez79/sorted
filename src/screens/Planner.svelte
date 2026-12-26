<script>
  // Planner tab (milestone 3), as in the Style 1 design: a week strip on top and
  // dated tasks grouped into Overdue, Today, Tomorrow, This week and Later.
  // Tap a day in the strip to see just that day; tap a task to edit it.
  // The strip moves a week at a time with the arrows or a sideways swipe.
  // Month (milestone 9) swaps the strip for a whole month, with the picked day's tasks under it
  // (finished ones too) and a search box. It always opens on Week. On a larger screen (milestone 9.5)
  // the month goes on the right, with its arrows, and stays there during a search.
  import { tick } from 'svelte';
  import AppHeader from '../components/AppHeader.svelte';
  import MonthGrid from '../components/MonthGrid.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import { categoryOf } from '../lib/categories.js';
  import { addDays, daysFrom, shortDate, timeLabel } from '../lib/dates.js';
  import { MediaQuery } from 'svelte/reactivity';
  import { fly } from 'svelte/transition';
  import { habitProgress, habitsOn } from '../lib/habits.js';
  import { goTo } from '../lib/tab.svelte.js';
  import {
    allItemsOn, dateTag, dayTag, groupItems, itemsOn, monthStart, monthTag, searchItems, weekStrip, whenLabel,
  } from '../lib/planner.js';
  import { tasks, loadTasks, addTask, updateTask, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';

  let { today } = $props();
  let picked = $state(null); // a day picked in the strip, or null for the full list
  let closed = $state({ nodate: true }); // group key -> folded (No date starts folded)
  let sheet;
  let shift = $state(0); // days the strip is moved from this week, in steps of 7
  let dir = $state(1); // which way the last move went, for the slide-in
  let swipe = null; // where a touch started on the strip
  let swiped = false;

  const day = $derived(picked && picked !== today ? picked : null);
  const strip = $derived(weekStrip(addDays(today, shift), tasks.items));
  const stripMid = $derived(strip[3].iso);
  const groups = $derived(groupItems(tasks.items, today));
  const dayItems = $derived(day ? itemsOn(tasks.items, day) : []);
  const anyDated = $derived(groups.some((g) => !g.undated && g.items.length > 0));
  // Habits live on the Habits tab, so the Planner points to them instead.
  const habits = $derived(habitProgress(habitsOn(tasks.items, today), tasks.checkedToday));
  const shownGroups = $derived(anyDated ? groups : groups.filter((g) => g.undated));

  // Month view. One day is always picked: today, until another is tapped.
  let mode = $state('week'); // 'week' or 'month'
  let monthPick = $state(null); // the picked day, or null for today
  let query = $state('');
  let lastQuery = $state(''); // the search a jump came from, for the way back
  let foundId = $state(null); // the task a search result jumped to, outlined in the list
  let list = $state();
  const wide = new MediaQuery('min-width: 900px'); // two panes, as in app.css
  const monthRight = $derived(mode === 'month' && wide.current);

  const monthDay = $derived(monthPick || today);
  const month = $derived(monthStart(monthDay));
  const monthItems = $derived(allItemsOn(tasks.items, monthDay));
  const searching = $derived(mode === 'month' && query.trim() !== '');
  const results = $derived(searching ? searchItems(tasks.items, query, today) : []);
  const resultCount = $derived(results.reduce((n, g) => n + g.results.length, 0));
  const away = $derived(mode === 'month' ? monthDay !== today : shift !== 0);

  function show(next) {
    if (next === mode) return;
    // Keep looking at the same day in the other view.
    if (next === 'month') {
      monthPick = day || (shift ? stripMid : null);
    } else {
      picked = monthPick === today ? null : monthPick;
      shift = picked ? Math.floor((daysFrom(today, picked) + 2) / 7) * 7 : 0;
    }
    query = lastQuery = '';
    foundId = null;
    mode = next;
  }

  function pickMonthDay(iso) {
    monthPick = iso === today ? null : iso;
    foundId = null;
  }

  /** One week or one month, back (-1) or forward (1). A new month opens on today or its 1st. */
  function move(step) {
    dir = step;
    if (mode === 'week') {
      shift += step * 7;
      return;
    }
    query = ''; // the arrows are still there during a search on a larger screen
    const start = monthStart(month, step);
    pickMonthDay(start === monthStart(today) ? today : start);
  }

  function backToToday() {
    if (mode === 'month') {
      query = '';
      dir = monthDay > today ? -1 : 1;
      pickMonthDay(today);
      return;
    }
    dir = shift > 0 ? -1 : 1;
    shift = 0;
    picked = null;
  }

  /** Tapping a search result goes to its day. A task without a day opens; a habit is on its own tab. */
  async function openResult(t) {
    if (t.is_habit) return goTo('habits');
    if (!t.due_date) return sheet.open(t);
    pickMonthDay(t.due_date);
    foundId = t.id;
    lastQuery = query;
    query = '';
    await tick();
    const row = list?.querySelector('.found');
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'center' });
  }

  function backToResults() {
    query = lastQuery;
    lastQuery = '';
    foundId = null;
  }

  function swipeStart(e) {
    if (e.pointerType === 'mouse') return;
    swipe = { x: e.clientX, y: e.clientY };
  }

  function swipeEnd(e) {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    swiped = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5;
    if (swiped) move(dx < 0 ? 1 : -1);
    setTimeout(() => (swiped = false));
  }

  // A swipe ends in pointerup; skip the click that would also pick a day.
  function stripClick(e) {
    if (swiped) {
      e.stopPropagation();
      e.preventDefault();
    }
  }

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

{#snippet row(t, { when, at = '', note = '', late = false, onTap = () => sheet.open(t) })}
  <li>
    <button type="button" class="item card" class:late class:found={t.id === foundId} onclick={onTap}>
      <span class="when mono">{when}{#if at && at !== when}<span class="at">{at}</span>{/if}</span>
      <span class="body">
        <span class="title" class:finished={!!t.done_at}>{#if t.emoji}<span class="emoji" aria-hidden="true">{t.emoji}</span>{/if}{t.title}</span>
        {#if note}<span class="note">{note}</span>{/if}
        <span class="tags">
          <span class="tag mono" style:background={tagColor(t, late)}>{late ? 'LATE · ' : ''}{tagText(t)}</span>
          {#if t.done_at}<span class="tag mono" style:background="var(--mint)">DONE</span>{/if}
        </span>
      </span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
  </li>
{/snippet}

{#snippet monthLabel(iso)}
  <p class="mono month">{monthTag(iso)}</p>
{/snippet}

{#snippet arrows()}
  <div class="nav">
    {#if away}
      <button type="button" class="pill now" aria-label={mode === 'month' ? 'Back to today' : null} onclick={backToToday}>{mode === 'month' ? 'Today' : 'This week'}</button>
    {/if}
    <button type="button" class="arrow-btn" aria-label="Earlier {mode}" onclick={() => move(-1)}>‹</button>
    <button type="button" class="arrow-btn" aria-label="Later {mode}" onclick={() => move(1)}>›</button>
  </div>
{/snippet}

{#snippet dayActions(iso, label, onBack)}
  <div class="actions">
    <button type="button" class="pill add" onclick={() => sheet.open(null, { due_date: iso })}>+ Add for {shortDate(iso)}</button>
    {#if onBack}<button type="button" class="pill" onclick={onBack}>{label}</button>{/if}
  </div>
{/snippet}

<main class="screen" class:month-right={monthRight}>
  <AppHeader />

  <div class="pane stay">
    <div class="part head">
      <div class="top">
        <h1>Planner</h1>
        {#if !searching && !monthRight}
          {@render arrows()}
        {/if}
      </div>

      <div class="seg card" role="group" aria-label="View">
        <button type="button" aria-pressed={mode === 'week'} onclick={() => show('week')}>Week</button>
        <button type="button" aria-pressed={mode === 'month'} onclick={() => show('month')}>Month</button>
      </div>

      {#if mode === 'month'}
        <form class="search card" role="search" onsubmit={(e) => (e.preventDefault(), document.activeElement?.blur())}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <label class="sr-only" for="planner-search">Search your tasks</label>
          <input
            id="planner-search"
            type="text"
            bind:value={query}
            placeholder="Search your tasks…"
            maxlength="100"
            autocomplete="off"
            enterkeyhint="search"
            onkeydown={(e) => e.key === 'Escape' && (query = '')}
          />
          {#if query}
            <button type="button" class="clear" aria-label="Clear search" onclick={() => (query = '')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          {/if}
        </form>
      {/if}
    </div>

    <div class="part cal">
      {#if mode === 'month'}
        {#if !searching || monthRight}
          {#if monthRight}
            <div class="cal-top">{@render monthLabel(month)}{@render arrows()}</div>
          {:else}
            {@render monthLabel(month)}
          {/if}
          {#key month}
            <div
              class="swipe"
              role="presentation"
              in:fly={{ x: dir * 40, duration: 180 }}
              onpointerdown={swipeStart}
              onpointerup={swipeEnd}
              onpointercancel={() => (swipe = null)}
              onclickcapture={stripClick}
            >
              <MonthGrid {month} picked={monthDay} {today} items={tasks.items} onPick={(iso) => ((query = ''), pickMonthDay(iso))} />
            </div>
          {/key}
        {/if}
      {:else}
      {@render monthLabel(day || (shift ? stripMid : today))}
      {#key shift}
      <div
        class="strip"
        role="group"
        aria-label="Week"
        in:fly={{ x: dir * 40, duration: 180 }}
        onpointerdown={swipeStart}
        onpointerup={swipeEnd}
        onpointercancel={() => (swipe = null)}
        onclickcapture={stripClick}
      >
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
      {/key}
      {/if}

      {#if tasks.error}
        <p class="error" role="alert">
          {tasks.error}
          <button type="button" onclick={() => ((tasks.error = ''), loadTasks(today))}>Retry</button>
        </p>
      {/if}

      {#if mode === 'week' && !day && habits.total > 0}
        <button type="button" class="habits card" class:all={habits.allDone} onclick={() => goTo('habits')}>
          <span class="hcount mono">{habits.done}/{habits.total}</span>
          <span class="body">
            <span class="title">{habits.allDone ? 'Habits all done today' : 'Don’t forget your habits'}</span>
            <span class="hsub">{habits.allDone ? 'Nice work. Your day’s on track.' : `${habits.left} of ${habits.total} left today. Tap to tick them off.`}</span>
          </span>
          <span class="chev" aria-hidden="true">›</span>
        </button>
      {/if}
    </div>
  </div>

  <div class="pane">
    {#if !tasks.loaded && tasks.items.length === 0}
      <ul class="list" aria-busy={tasks.loading} aria-label="Loading planner">
        {#each [1, 2, 3] as n (n)}<li class="ghost card"></li>{/each}
      </ul>
    {:else if searching}
      <p class="sr-only" role="status">{resultCount === 1 ? '1 result' : `${resultCount} results`}</p>
      {#each results as g (g.key)}
        <section class="group">
          <div class="group-head static">
            <h2>{g.name}</h2>
            <span class="tag mono" style:background="var(--lavender)">{g.results.length}</span>
          </div>
          <ul class="list">
            {#each g.results as { task: t, note } (t.id)}
              {@render row(t, {
                when: t.is_habit ? 'REPEATS' : t.due_date ? dateTag(t.due_date, today) : 'NO DATE',
                at: timeLabel(t.due_time),
                note,
                late: g.key === 'past' && !t.done_at,
                onTap: () => openResult(t),
              })}
            {/each}
          </ul>
        </section>
      {:else}
        <EmptyState tab="planner" title="Nothing found." line="Try another word, or part of one. An emoji works too." />
      {/each}
    {:else if mode === 'month'}
      <section class="group" bind:this={list}>
        <div class="group-head static">
          <h2>{monthDay === today ? 'Today' : shortDate(monthDay)}</h2>
          {#if monthDay === today}<span class="mono sub">{dayTag(today)}</span>{/if}
          <span class="tag mono" style:background="var(--lavender)">{monthItems.length}</span>
        </div>
        {#if monthItems.length}
          <ul class="list">
            {#each monthItems as t (t.id)}
              {@render row(t, { when: timeLabel(t.due_time) || 'ANYTIME', late: monthDay < today && !t.done_at })}
            {/each}
          </ul>
        {:else}
          <p class="none">Nothing {monthDay < today ? 'was due' : 'due'} {monthDay === today ? 'today. Enjoy it.' : 'this day.'}</p>
        {/if}
        {@render dayActions(monthDay, 'Back to results', lastQuery && foundId ? backToResults : null)}
      </section>
    {:else if day}
      <section class="group">
        <div class="group-head static">
          <h2>{shortDate(day)}</h2>
          <span class="tag mono" style:background="var(--lavender)">{dayItems.length}</span>
        </div>
        {#if dayItems.length}
          <ul class="list">
            {#each dayItems as t (t.id)}{@render row(t, { when: whenLabel(t.due_date, today, t.due_time), at: timeLabel(t.due_time), late: day < today })}{/each}
          </ul>
        {:else}
          <div class="empty">
            <p class="big">Nothing due {shortDate(day)}.</p>
            <p>A free day. Want to plan something?</p>
          </div>
        {/if}
        {@render dayActions(day, 'Show everything', () => (picked = null))}
      </section>
    {:else}
      {#if !anyDated}
        <EmptyState tab="planner" title="Your week is wide open." line="Give a task a due date and it lands here.">
          <button type="button" class="pill add solid" onclick={() => sheet.open(null, { due_date: today })}>+ Add a task</button>
        </EmptyState>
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
                {#each g.items as t (t.id)}{@render row(t, { when: whenLabel(t.due_date, today, t.due_time), at: timeLabel(t.due_time), late: !!g.late })}{/each}
              </ul>
            {:else}
              <p class="none">Nothing due today. Enjoy it.</p>
            {/if}
          {/if}
        </section>
      {/each}
      {#if anyDated}<p class="done mono">THAT’S EVERYTHING. FUTURE YOU SAYS THANKS.</p>{/if}
    {/if}
  </div>
</main>

<TaskSheet bind:this={sheet} {today} onSave={save} onDelete={remove} onClose={() => {}} />

<style>
  .screen {
    --gap: 14px;
  }
  /* The left pane's two halves only matter in the month view on a larger screen, where the
     calendar moves to the right and the list goes under the search box. */
  .part {
    display: contents;
  }
  @media (min-width: 900px) {
    .month-right {
      grid-template-rows: auto auto 1fr;
      row-gap: var(--gap);
    }
    .month-right > .pane.stay {
      display: contents;
    }
    .month-right .part {
      display: flex;
      flex-direction: column;
      gap: var(--gap);
      min-width: 0;
    }
    .month-right .head {
      grid-area: 2 / 1;
      margin-top: 14px;
    }
    .month-right .cal {
      grid-area: 2 / 2 / span 2;
      align-self: start;
      margin-top: 14px;
    }
    .month-right > .pane:not(.stay) {
      grid-area: 3 / 1;
    }
  }
  @media (min-width: 900px) and (min-height: 700px) {
    .month-right .cal {
      position: sticky;
      top: calc(20px + env(safe-area-inset-top));
    }
  }
  .cal-top {
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .cal-top .month {
    margin: 0 2px;
    font-size: 16px;
  }
  .month {
    margin: 4px 2px -4px; /* sits close to the calendar under it */
    font-weight: 700;
    font-size: 13px;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  h1 {
    margin: 0;
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.05;
  }
  .top {
    min-height: 48px; /* the same with or without the buttons, so nothing jumps */
    display: flex;
    flex-wrap: wrap; /* on the narrowest phones the buttons drop below the title */
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .nav {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .arrow-btn {
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 14px;
    background: var(--card);
    box-shadow: var(--card-shadow);
    color: var(--ink);
    font: inherit;
    font-size: 26px;
    line-height: 1;
    padding: 0 0 3px;
    cursor: pointer;
  }
  .now {
    min-height: 44px;
    padding: 0 14px;
  }
  .seg {
    display: flex;
    padding: 4px;
    border-radius: 14px;
  }
  .seg button {
    flex: 1;
    height: 40px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--muted);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .seg button[aria-pressed='true'] {
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .search {
    display: flex;
    align-items: center;
    padding: 0 4px 0 14px;
    border-radius: 16px;
  }
  .search:focus-within {
    outline: 2px solid var(--lavender);
  }
  .search svg {
    flex: none;
    width: 20px;
    height: 20px;
    fill: none;
    stroke: var(--muted);
    stroke-width: 2.2;
    stroke-linecap: round;
  }
  .search input {
    flex: 1;
    min-width: 0;
    height: 48px;
    border: 0;
    outline: none;
    background: transparent;
    padding: 0 10px;
    font-size: 16px; /* 16px stops iOS zooming into the field */
    font-weight: 500;
  }
  .search input::placeholder {
    color: var(--muted);
  }
  .clear {
    flex: none;
    width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .swipe {
    touch-action: pan-y;
  }
  .strip {
    touch-action: pan-y;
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
  .group-head.static h2:has(+ .sub) {
    flex: none;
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
  .item.found {
    outline: 2.5px solid var(--focus);
    outline-offset: -1px;
  }
  .at {
    display: block;
    margin-top: 2px;
    font-weight: 600;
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
  .title.finished {
    text-decoration: line-through;
    color: var(--muted);
  }
  .note {
    font-size: 13px;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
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
    border: 0;
    background: var(--lavender);
    color: var(--on-pastel);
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
