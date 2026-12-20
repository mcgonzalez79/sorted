<script>
  // Habits tab (milestone 4), as in the Style 1 design: today's every-day tasks as a
  // checklist with a progress ring. Ticks are stored per day, so the list starts fresh
  // at local midnight (Home.svelte moves "today" on). Streak card and weekly grid
  // come in milestone 8; XP in milestone 6.
  import Logo from '../components/Logo.svelte';
  import TaskSheet from '../components/TaskSheet.svelte';
  import { logOut } from '../lib/auth.svelte.js';
  import { categoryOf } from '../lib/categories.js';
  import { RING, habitList, habitProgress } from '../lib/habits.js';
  import { tasks, loadTasks, addTask, updateTask, toggleDone, deleteTask } from '../lib/tasks.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';

  let { today } = $props();
  let sheet;

  const habits = $derived(habitList(tasks.items));
  const p = $derived(habitProgress(habits, tasks.checkedToday));
  const isOn = (h) => tasks.checkedToday.includes(h.id);

  async function toggle(h) {
    const finishing = !isOn(h);
    const wasLast = finishing && p.left === 1;
    await toggleDone(h, today);
    if (!finishing || tasks.error) return;
    showToast({ text: wasLast ? 'ALL HABITS DONE' : 'NICE WORK' }, 1600);
  }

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

<main class="screen">
  <header class="top">
    <Logo size={26} />
    <button class="logout" type="button" onclick={logOut}>Log out</button>
  </header>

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

  {#if tasks.loading && tasks.items.length === 0}
    <div class="hero ghost card" aria-busy="true" aria-label="Loading habits"></div>
  {:else if habits.length === 0}
    <div class="empty">
      <p class="big">No habits yet.</p>
      <p>Things you do every day, like brushing teeth or reading, go here. Tick them off and they come back fresh tomorrow.</p>
      <button type="button" class="pill solid" onclick={addHabit}>+ Add a habit</button>
    </div>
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
              {#if cat}<span><span class="tag mono" style:background={cat.color}>{cat.label.toUpperCase()}</span></span>{/if}
            </span>
          </button>
          <button type="button" class="edit" aria-label="Edit {h.title}" disabled={pending} onclick={() => sheet.open(h)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" /></svg>
          </button>
        </li>
      {/each}
    </ul>

    <button type="button" class="pill add" onclick={addHabit}>+ Add a habit</button>
    <p class="hint">Tap a habit to tick it. Ticks clear at midnight, ready for tomorrow.</p>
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
    margin-top: 14px;
    background: var(--on-pastel);
    color: #fff;
  }
  .hint {
    margin: 0;
    font-size: 13px;
    color: var(--muted);
  }
  .empty {
    padding: 24px 20px;
    border-radius: 22px;
    background: var(--mint);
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
