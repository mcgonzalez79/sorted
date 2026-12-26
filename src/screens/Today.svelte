<script>
  // Today tab (milestone 5), as in the Style 1 design: a greeting, today's progress
  // across tasks and habits, what's due today or late, and today's habits to tick.
  // The streak card (milestone 6) sits beside the level and XP card (milestone 7).
  import AppHeader from '../components/AppHeader.svelte';
  import TaskRow from '../components/TaskRow.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import StreakCard from '../components/StreakCard.svelte';
  import NextBadge from '../components/NextBadge.svelte';
  import ThemeScene from '../components/ThemeScene.svelte';
  import LevelCard from '../components/LevelCard.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import Snow from '../components/Snow.svelte';
  import Confetti from '../components/Confetti.svelte';
  import Stars from '../components/Stars.svelte';
  import Shapes from '../components/Shapes.svelte';
  import { profile } from '../lib/profile.svelte.js';
  import { habitList, habitsOn, habitStreak, savedNote } from '../lib/habits.js';
  import { bitsFor } from '../lib/holidayBits.js';
  import { theme } from '../lib/theme.svelte.js';
  import { goTo } from '../lib/tab.svelte.js';
  import { todayTasks, todayProgress, greeting, dayTag } from '../lib/today.js';
  import { tasks, isCheckedToday, loadTasks, addTask, updateTask, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';
  import { toggleTask } from '../lib/celebrate.svelte.js';
  import { levelInfo } from '../lib/levels.js';
  import { xp } from '../lib/xp.svelte.js';

  let { today } = $props();
  let sheet;

  const ready = $derived(tasks.loaded || tasks.items.length > 0);
  const name = $derived(profile.name);
  const hello = $derived(greeting(name, new Date(), theme.holiday));
  const bits = $derived(bitsFor(theme.holiday, theme.drawn));
  const plate = $derived(todayTasks(tasks.items, today));
  const allHabits = $derived(habitList(tasks.items));
  const habits = $derived(habitsOn(tasks.items, today)); // the ones that repeat today
  const streak = $derived(
    habitStreak(tasks.items, { pastDays: tasks.pastDays, lastDay: tasks.lastDay, tickedToday: tasks.checkedToday.length > 0 }, today),
  );
  const p = $derived(todayProgress(plate, habits, tasks.checkedToday));
  const open = $derived([...plate.late, ...plate.due]);
  // Up to 12 pieces in the progress bar, as in the design; past that it's one smooth bar.
  const pieces = $derived(p.total <= 12 ? Array.from({ length: p.total }, (_, i) => i < p.finished) : null);

  const showStreak = $derived(allHabits.length > 0 || streak.days > 0);

  const toggle = (task) => toggleTask(task, today);

  const moveToToday = (task) => updateTask(task.id, { due_date: today });

  async function save(task, fields) {
    if (task) await updateTask(task.id, fields);
    else await addTask(fields);
    const note = savedNote(fields, today);
    if (note && !tasks.error) showToast({ text: note }, 2500);
  }

  async function remove(task) {
    const deleted = await deleteTask(task.id);
    if (deleted) showToast({ text: 'Task deleted', undo: deleted }, 5000);
  }

  const addForToday = () => sheet.open(null, { due_date: today });
  const addHabit = () => sheet.open(null, { is_habit: true });
</script>

{#snippet move(task)}
  <button type="button" class="move" onclick={() => moveToToday(task)} aria-label="Move {task.title} to today">→ Today</button>
{/snippet}

<main class="screen">
  <AppHeader />

  <div class="pane">
    <div>
      <p class="mono kicker">{dayTag(today)}</p>
      <h1>{hello}<br /><span class="accent">{ready ? p.headline : ''}</span></h1>
    </div>

    {#if tasks.error}
      <p class="error" role="alert">
        {tasks.error}
        <button type="button" onclick={() => ((tasks.error = ''), loadTasks(today))}>Retry</button>
      </p>
    {/if}

    {#if !ready}
      <div class="progress ghost" aria-busy={tasks.loading} aria-label="Loading today"></div>
    {:else}
      {#if p.total > 0}
      <section class="progress" class:all={p.total > 0 && p.left === 0} class:snowy={theme.holiday?.key === 'christmas'} class:party={theme.holiday && theme.holiday.key !== 'christmas'} class:drawn={theme.drawn} aria-label="Today's progress">
          {#if theme.holiday?.key === 'christmas'}<Snow falling={p.left === 0} />{/if}
          {#if theme.holiday?.key === 'newyear' || (theme.holiday && bits)}<Confetti falling={p.left === 0} {bits} />{/if}
          {#if theme.holiday?.key === 'newyear-eve'}<Stars twinkling={p.left === 0} />{/if}
          {#if theme.drawn && p.left === 0}<Confetti falling sprinkle={false} {bits} />{/if}
          {#if p.left === 0 && !theme.drawn}<span class="cheer"><Shapes tab="planner" /></span>{/if}
          <div class="p-head">
            <span class="p-title">{p.left === 0 ? theme.holiday?.allDone || 'All sorted. W secured.' : 'Today’s progress'}</span>
            <span class="mono count" role="img" aria-label="{p.finished} of {p.total} done"
              >{p.finished}<span class="of">/{p.total}</span></span
            >
          </div>
          {#if pieces}
            <div class="pieces" aria-hidden="true" style:--n={p.total}>
              {#each pieces as on, i (i)}<span class:on></span>{/each}
            </div>
          {:else}
            <div class="bar" aria-hidden="true"><span style:width="{(p.finished / p.total) * 100}%"></span></div>
          {/if}
          {#if theme.drawn}<div class="scene"><ThemeScene name={theme.drawn} share={p.finished / p.total} /></div>{/if}
      </section>
      {/if}

      {#if showStreak || xp.loaded}
        <div class="pair" class:both={showStreak && xp.loaded}>
          {#if showStreak}<StreakCard {streak} wide={!xp.loaded} />{/if}
          {#if xp.loaded}<LevelCard info={levelInfo(xp.total)} wide={!showStreak} />{/if}
        </div>
      {/if}
      <NextBadge />
    {/if}
  </div>

  <div class="pane">
    {#if ready}
      <section aria-labelledby="up-next">
        <div class="sec-head">
          <h2 id="up-next">Up next</h2>
          <button type="button" class="link" onclick={() => goTo('tasks')}>All tasks →</button>
        </div>

        {#if open.length === 0 && plate.done.length === 0}
          <EmptyState tab="today" title="Nothing due today!" line="Your plate is clear. Enjoy it, add something for today, or plan ahead in the Planner." />
        {:else}
          {#if open.length === 0}
            <p class="cleared">Everything due today is done. Nice.</p>
          {/if}
          <ul class="list">
            {#each plate.late as task (task.id)}
              <TaskRow {task} {today} onToggle={toggle} onEdit={(t) => sheet.open(t)} onDelete={remove} action={move} />
            {/each}
            {#each plate.due as task (task.id)}
              <TaskRow {task} {today} onToggle={toggle} onEdit={(t) => sheet.open(t)} onDelete={remove} />
            {/each}
            {#each plate.done as task (task.id)}
              <TaskRow {task} {today} onToggle={toggle} onEdit={(t) => sheet.open(t)} onDelete={remove} />
            {/each}
          </ul>
        {/if}
        <button type="button" class="pill add" onclick={addForToday}>+ Add for today</button>
      </section>

      <section aria-labelledby="today-habits">
        <div class="sec-head">
          <h2 id="today-habits">Habits</h2>
          {#if allHabits.length}
            <button type="button" class="link" onclick={() => goTo('habits')}>All habits →</button>
          {/if}
        </div>
        {#if allHabits.length === 0}
          <p class="no-habits">Things you do again and again, like reading or walking the dog, show up here to tick.</p>
          <button type="button" class="pill add" onclick={addHabit}>+ Add a habit</button>
        {:else if habits.length === 0}
          <p class="no-habits">No habits today. Enjoy the day off.</p>
        {:else}
          <div class="habits" role="group" aria-label="Today's habits">
            {#each habits as h (h.id)}
              {@const on = isCheckedToday(h)}
              <button
                type="button"
                class="habit"
                class:on
                aria-pressed={on}
                disabled={String(h.id).startsWith('temp-')}
                onclick={() => toggle(h)}
              >
                {#if on}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{/if}
                {#if h.emoji}<span aria-hidden="true">{h.emoji}</span>{/if}
                <span class="h-title">{h.title}</span>
              </button>
            {/each}
          </div>
        {/if}
      </section>
    {/if}
  </div>
</main>

<TaskSheet bind:this={sheet} {today} onSave={save} onDelete={remove} onClose={() => {}} />

<style>
  .screen {
    --gap: 16px;
  }
  .kicker {
    margin: 0;
    font-size: 13px;
    color: var(--muted);
    letter-spacing: 0.08em;
  }
  h1 {
    margin: 4px 0 0;
    font-size: 34px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.08;
  }
  .accent {
    color: var(--headline);
  }
  .progress {
    padding: 16px 18px;
    border-radius: 22px;
    background: var(--hero, var(--pink));
    color: var(--hero-ink, var(--on-pastel));
  }
  .progress.all {
    position: relative;
    overflow: hidden;
    background: var(--hero-done, var(--mint));
    padding-right: 110px;
  }
  /* Christmas: room for the snow along the top. */
  .progress.snowy {
    position: relative;
    overflow: hidden;
    padding-top: 32px;
  }
  .progress.snowy .of {
    opacity: 0.85;
  }
  /* Other holidays: room for what's falling, and for the whole drawing (a sign, a pumpkin). */
  .progress.party {
    position: relative;
    overflow: hidden;
    padding-top: 30px;
  }
  .progress.party.all {
    padding-right: 128px;
  }
  /* The holidays through the year draw wider than the New Year's sign: shrink them to keep the count clear. */
  :global([data-holiday]:not([data-holiday^='newyear'])) .progress.party .cheer {
    transform: scale(0.82);
    transform-origin: bottom right;
  }
  :global([data-holiday='newyear-eve']) .progress.party.all {
    padding-right: 140px; /* the clock is wider than the hat */
  }
  .progress.party .of {
    opacity: 0.85;
  }
  .progress.party .cheer {
    right: 4px;
    bottom: 4px;
  }
  /* Color themes: a scene fills the bottom of the card, edge to edge. */
  .progress.drawn {
    position: relative;
    overflow: hidden;
    padding: 16px 18px 0;
  }
  .scene {
    margin: 10px -18px 0;
  }
  /* "All sorted": the shapes pop up in the card's corner. */
  .cheer {
    position: absolute;
    right: -18px;
    bottom: -30px;
  }
  .progress.all .p-head,
  .progress.all .pieces,
  .progress.all .bar {
    position: relative;
  }
  .progress.ghost {
    height: 82px;
    opacity: 0.6;
  }
  .p-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
  }
  .p-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    white-space: pre-line;
  }
  .count {
    font-size: 24px;
    font-weight: 700;
  }
  .of {
    font-size: 16px;
    opacity: 0.6;
  }
  .pieces {
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    gap: 5px;
    margin-top: 10px;
  }
  .pieces span,
  .bar {
    height: 10px;
    border-radius: 4px;
    background: var(--piece, rgba(18, 18, 24, 0.18));
  }
  .pieces span.on {
    background: var(--piece-on, var(--on-pastel));
  }
  .bar {
    margin-top: 10px;
    border-radius: 999px;
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--piece-on, var(--on-pastel));
    border-radius: 999px;
    transition: width 0.3s ease;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .progress {
    display: block; /* not the flex column other sections use */
  }
  .pair {
    display: grid;
    gap: 12px;
  }
  .pair.both {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sec-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
  }
  .link {
    min-height: 48px;
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--link);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .move {
    min-height: 48px;
    padding: 0 12px;
    border: 0;
    border-radius: 12px;
    background: var(--peach);
    color: var(--on-pastel);
    font: 700 13px var(--font-ui);
    cursor: pointer;
    white-space: nowrap;
  }
  .cleared {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--good);
  }
  .no-habits {
    margin: 0;
    font-size: 15px;
    color: var(--muted);
  }
  .pill {
    min-height: 48px;
    padding: 0 18px;
    border-radius: 14px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }
  .pill.add {
    border: 1.5px dashed var(--dash);
    background: transparent;
    color: var(--ink);
  }
  .habits {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .habit {
    min-height: 48px;
    max-width: 100%;
    padding: 0 14px;
    border-radius: 14px;
    border: 1.5px dashed var(--dash);
    background: transparent;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
  }
  .habit.on {
    border: 1.5px solid transparent;
    background: var(--mint);
    color: var(--on-pastel);
    font-weight: 700;
  }
  .habit svg {
    width: 16px;
    height: 16px;
    flex: none;
    fill: none;
    stroke: var(--on-pastel);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .h-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .habit:disabled {
    opacity: 0.6;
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
    min-height: 48px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: var(--on-pastel);
    color: #fff;
    font-weight: 700;
    cursor: pointer;
  }
  @media (prefers-reduced-motion: reduce) {
    .bar span,
    .habit {
      transition: none;
    }
  }
</style>
