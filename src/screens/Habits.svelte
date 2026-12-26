<script>
  // Habits tab, as in the Style 1 design: the habits that repeat today as a checklist with a
  // progress ring (milestone 4), the streak card and the week grid (milestone 6).
  // Habits for other days wait in their own list at the bottom. Ticks are stored per day, so the list starts fresh
  // at local midnight (Home.svelte moves "today" on).
  import AppHeader from '../components/AppHeader.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import StreakCard from '../components/StreakCard.svelte';
  import WeekCard from '../components/WeekCard.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import { categoryOf } from '../lib/categories.js';
  import { RING, comingDay, habitList, habitProgress, habitsOn, habitStreak, isDueOn, nextDue, repeatLabel, weekGrid } from '../lib/habits.js';
  import { POINTS } from '../lib/levels.js';
  import { tasks, allWeekChecks, loadTasks, addTask, updateTask, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';
  import { toggleTask } from '../lib/celebrate.svelte.js';

  let { today } = $props();
  let sheet;

  const all = $derived(habitList(tasks.items));
  const habits = $derived(habitsOn(tasks.items, today));
  const resting = $derived(all.filter((h) => !isDueOn(h, today)));
  const nextDay = $derived(resting.map((h) => nextDue(h, today)).sort()[0]);
  const streak = $derived(
    habitStreak(tasks.items, { pastDays: tasks.pastDays, lastDay: tasks.lastDay, tickedToday: tasks.checkedToday.length > 0 }, today),
  );
  const week = $derived(weekGrid(tasks.items, allWeekChecks(), today));
  const p = $derived(habitProgress(habits, tasks.checkedToday));
  const isOn = (h) => tasks.checkedToday.includes(h.id);

  const toggle = (h) => toggleTask(h, today);

  async function save(task, fields) {
    if (task) await updateTask(task.id, fields);
    else await addTask(fields);
  }

  async function remove(task) {
    const deleted = await deleteTask(task.id);
    if (deleted) showToast({ text: 'Habit deleted', undo: deleted }, 5000);
  }

  const addHabit = () => sheet.open(null, { is_habit: true });
</script>

<main class="screen" class:solo={all.length === 0}>
  <AppHeader />

  <div class="pane">
    <div>
      <p class="mono kicker">RESETS AT MIDNIGHT</p>
      <h1>Habits</h1>
    </div>

    {#if tasks.error}
      <p class="error" role="alert">
        {tasks.error}
        <button type="button" onclick={() => ((tasks.error = ''), loadTasks(today))}>Retry</button>
      </p>
    {/if}

    {#if !tasks.loaded && tasks.items.length === 0}
      <div class="hero ghost card" aria-busy={tasks.loading} aria-label="Loading habits"></div>
    {:else if all.length === 0}
      <EmptyState tab="habits" title="No habits yet." line="Things you do again and again, like brushing teeth or packing your bag, go here. Pick their days, tick them off, and they come back fresh.">
        <button type="button" class="pill solid" onclick={addHabit}>+ Add a habit</button>
      </EmptyState>
    {:else}
      {#if habits.length === 0}
        <section class="hero" aria-label="Today's progress">
          <div class="hero-text">
            <p class="hero-title">Day off.</p>
            <p class="hero-line">No habits today. Back {comingDay(nextDay, today)}.</p>
          </div>
        </section>
      {:else}
      <section class="hero" class:all={p.allDone} aria-label="Today's progress">
        <svg class="ring" viewBox="0 0 84 84" role="img" aria-label="{p.done} of {p.total} habits done">
          <circle cx="42" cy="42" r="34" class="track" />
          <circle
            cx="42"
            cy="42"
            r="34"
            class="fill"
            stroke-dasharray={RING}
            stroke-dashoffset={p.offset}
            transform="rotate(-90 42 42)"
          />
          <text x="42" y="49" text-anchor="middle" class="mono">{p.done}/{p.total}</text>
        </svg>
        <div class="hero-text" aria-live="polite">
          <p class="hero-title">{p.title}</p>
          <p class="hero-line">{p.line}</p>
        </div>
      </section>
      {/if}

      <div class="pair">
        <StreakCard {streak} />
        <WeekCard {week} />
      </div>

    {/if}
  </div>

  <div class="pane">
    {#if all.length}
      {#if habits.length}
      <ul class="list">
        {#each habits as h (h.id)}
          {@const on = isOn(h)}
          {@const cat = categoryOf(h.category)}
          {@const pending = String(h.id).startsWith('temp-')}
          <li class="row card" class:on class:pending>
            <button type="button" class="tick" aria-pressed={on} disabled={pending} onclick={() => toggle(h)}>
              <span class="ck" aria-hidden="true">
                {#if on}<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>{/if}
              </span>
              <span class="body">
                <span class="title">{#if h.emoji}<span class="emoji" aria-hidden="true">{h.emoji}</span>{/if}{h.title}</span>
                {#if cat || h.repeat_days}
                  <span class="meta">
                    {#if cat}<span class="tag mono" style:background={cat.color}>{cat.label.toUpperCase()}</span>{/if}
                    {#if h.repeat_days}<span class="mono days">{repeatLabel(h.repeat_days)}</span>{/if}
                  </span>
                {/if}
              </span>
            </button>
            <button type="button" class="edit" aria-label="Edit {h.title}" disabled={pending} onclick={() => sheet.open(h)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" /></svg>
            </button>
          </li>
        {/each}
      </ul>
      {/if}

      {#if resting.length}
        <section aria-labelledby="resting">
          <h2 id="resting">Not today</h2>
          <ul class="list">
            {#each resting as h (h.id)}
              <li>
                <button type="button" class="rest card" aria-label="Edit {h.title}" disabled={String(h.id).startsWith('temp-')} onclick={() => sheet.open(h)}>
                  <span class="body">
                    <span class="title">{#if h.emoji}<span class="emoji" aria-hidden="true">{h.emoji}</span>{/if}{h.title}</span>
                    <span class="mono days">{repeatLabel(h.repeat_days)}</span>
                  </span>
                  <span class="back">Back {comingDay(nextDue(h, today), today)}</span>
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      <button type="button" class="pill add" onclick={addHabit}>+ Add a habit</button>
      <p class="hint">Tap a habit to tick it. Each one is +{POINTS.habit} XP, and all of them is +{POINTS.allHabits} more. Ticks clear at midnight.</p>
    {/if}
  </div>
</main>

<TaskSheet bind:this={sheet} {today} onSave={save} onDelete={remove} onClose={() => {}} />

<style>
  .screen {
    --gap: 14px;
  }
  .kicker {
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
  .hero {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 18px;
    border-radius: 22px;
    background: var(--mint);
    color: var(--on-pastel);
  }
  .hero.ghost {
    height: 116px;
    background: var(--card);
    opacity: 0.6;
  }
  .ring {
    width: 84px;
    height: 84px;
    flex: none;
  }
  .ring circle {
    fill: none;
    stroke-width: 11;
  }
  .ring .track {
    stroke: rgba(18, 18, 24, 0.15);
  }
  .ring .fill {
    stroke: var(--on-pastel);
    stroke-linecap: round;
    transition: stroke-dashoffset 0.4s ease;
  }
  .ring text {
    fill: var(--on-pastel);
    font-size: 20px;
    font-weight: 700;
  }
  .hero-text {
    flex: 1;
    min-width: 0;
  }
  .hero-title {
    margin: 0;
    font-size: 21px;
    font-weight: 700;
    line-height: 1.15;
  }
  .hero-line {
    margin: 4px 0 0;
    font-size: 14px;
    font-weight: 500;
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  h2 {
    margin: 4px 0 8px;
    font-size: 20px;
    font-weight: 600;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .days {
    font-size: 12px;
    color: var(--muted);
  }
  .on .days {
    color: inherit;
  }
  .rest {
    width: 100%;
    min-height: 60px;
    padding: 10px 14px;
    border: 0;
    border-radius: 18px;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    cursor: pointer;
  }
  .back {
    flex: none;
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .row {
    display: flex;
    align-items: center;
    border-radius: 18px;
    color: var(--ink);
    transition: background-color 0.2s;
  }
  .row.on {
    background: var(--mint);
    box-shadow: none;
    color: var(--on-pastel);
  }
  .row.pending {
    opacity: 0.6;
  }
  .tick {
    flex: 1;
    min-width: 0;
    min-height: 60px;
    border: 0;
    background: none;
    color: inherit;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 6px 10px 14px;
    text-align: left;
    cursor: pointer;
    border-radius: 18px;
  }
  .ck {
    flex: none;
    width: 30px;
    height: 30px;
    box-sizing: border-box;
    border-radius: 9px;
    border: 2px solid var(--dash);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .on .ck {
    border: 0;
    background: var(--on-pastel);
  }
  .ck svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: var(--mint);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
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
  .tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: var(--on-pastel);
  }
  .on .tag {
    box-shadow: inset 0 0 0 1.5px rgba(18, 18, 24, 0.25);
  }
  .edit {
    flex: none;
    width: 48px;
    height: 48px;
    margin-right: 6px;
    border: 0;
    border-radius: 14px;
    background: none;
    color: var(--muted);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .on .edit {
    color: var(--on-pastel);
  }
  .edit svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .pill {
    min-height: 48px;
    padding: 0 16px;
    border-radius: 14px;
    border: 0;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    align-self: flex-start;
  }
  .pill.add {
    background: var(--mint);
    color: var(--on-pastel);
  }
  .pill.solid {
    border: 0;
    background: var(--mint);
    color: var(--on-pastel);
  }
  .hint {
    margin: 0;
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
  @media (prefers-reduced-motion: reduce) {
    .ring .fill,
    .row {
      transition: none;
    }
  }
</style>
