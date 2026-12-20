<script>
  // Me tab (milestone 5): who's logged in and a few numbers that exist today.
  // Level, XP and badges fill this screen in milestones 6 and 7, as in the Style 1 design.
  import Logo from '../components/Logo.svelte';
  import { auth, logOut } from '../lib/auth.svelte.js';
  import { firstName } from '../lib/today.js';
  import { habitList } from '../lib/habits.js';
  import { tasks } from '../lib/tasks.svelte.js';

  const name = $derived(firstName(auth.session?.user?.email) || 'You');
  const initial = $derived([...name][0].toUpperCase());
  const done = $derived(tasks.items.filter((t) => !t.is_habit && t.done_at).length);
  const todo = $derived(tasks.items.filter((t) => !t.is_habit && !t.done_at).length);
  const habits = $derived(habitList(tasks.items));
  const ticked = $derived(habits.filter((h) => tasks.checkedToday.includes(h.id)).length);
</script>

<main class="screen">
  <header class="top">
    <Logo size={26} />
  </header>

  <div class="who">
    <div class="avatar" aria-hidden="true">{initial}</div>
    <div>
      <h1>{name}</h1>
      <p class="mono sub">{auth.session?.user?.email || ''}</p>
    </div>
  </div>

  <div class="stats" aria-busy={tasks.loading && tasks.items.length === 0}>
    <div class="stat card"><span class="n">{done}</span><span class="mono k">TASKS DONE</span></div>
    <div class="stat card"><span class="n">{todo}</span><span class="mono k">TO DO</span></div>
    <div class="stat card"><span class="n">{ticked}/{habits.length}</span><span class="mono k">HABITS TODAY</span></div>
  </div>

  <section class="soon">
    <p class="mono tag">COMING SOON</p>
    <p class="big">Levels, XP and badges.</p>
    <p>Every task and habit you tick will earn XP. Level up from Rookie Planner to Day Boss and unlock badges.</p>
  </section>

  <button type="button" class="btn btn-ghost out" onclick={logOut}>Log out</button>
</main>

<style>
  .screen {
    max-width: 520px;
    margin: 0 auto;
    min-height: 100dvh;
    padding: calc(16px + env(safe-area-inset-top)) 20px calc(110px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .top {
    display: flex;
    align-items: center;
    min-height: 48px;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .avatar {
    width: 64px;
    height: 64px;
    flex: none;
    border-radius: 22px;
    background: var(--butter);
    color: var(--on-pastel);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: 700;
  }
  h1 {
    margin: 0;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.05;
    overflow-wrap: anywhere;
  }
  .sub {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }
  .stat {
    padding: 12px;
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .n {
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
  }
  .k {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--muted);
  }
  .soon {
    padding: 16px 18px;
    border-radius: 22px;
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .soon p {
    margin: 4px 0 0;
    font-size: 14px;
    font-weight: 500;
  }
  .soon .tag {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .soon .big {
    font-size: 20px;
    font-weight: 700;
  }
  .out {
    min-height: 48px;
    color: var(--muted);
    font-size: 15px;
    font-weight: 600;
  }
</style>
