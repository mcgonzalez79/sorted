<script>
  // Me tab, as in the Style 1 design: who's logged in, their level and XP (milestone 7) and a
  // few numbers. Badges and color themes join in milestone 8.
  import AppHeader from '../components/AppHeader.svelte';
  import { auth } from '../lib/auth.svelte.js';
  import { profile, initialOf, openProfile } from '../lib/profile.svelte.js';
  import { habitStreak } from '../lib/habits.js';
  import { POINTS, levelInfo } from '../lib/levels.js';
  import { tasks } from '../lib/tasks.svelte.js';
  import { xp } from '../lib/xp.svelte.js';

  let { today } = $props();

  const name = $derived(profile.name || 'You');
  const initial = $derived(initialOf(profile.name));
  const info = $derived(levelInfo(xp.total));
  const done = $derived(tasks.items.filter((t) => !t.is_habit && t.done_at).length);
  const streak = $derived(
    habitStreak(tasks.items, { pastDays: tasks.pastDays, lastDay: tasks.lastDay, tickedToday: tasks.checkedToday.length > 0 }, today),
  );
</script>

<main class="screen">
  <AppHeader />

  <div class="who">
    <div class="avatar" aria-hidden="true">{initial}</div>
    <div>
      <h1>{name}</h1>
      <p class="mono sub" class:rank={xp.loaded}>
        {xp.loaded ? `LVL ${info.level} · ${info.title.toUpperCase()}` : auth.session?.user?.email || ''}
      </p>
    </div>
  </div>

  {#if xp.loaded}
    <section class="next" aria-label="Next level">
      <div class="next-head">
        <span class="next-title">Next: {info.nextTitle}</span>
        <span class="mono count">{info.into}/{info.span} XP</span>
      </div>
      <div class="bar" aria-hidden="true"><span style:width="{info.share * 100}%"></span></div>
      <p>{info.toGo} XP to go to level {info.level + 1}.</p>
    </section>
  {/if}

  <div class="stats" aria-busy={tasks.loading && tasks.items.length === 0}>
    <div class="stat card"><span class="n">{done}</span><span class="mono k">TASKS DONE</span></div>
    <div class="stat card"><span class="n">{streak.days}</span><span class="mono k">DAY STREAK</span></div>
    <div class="stat card"><span class="n">{xp.loaded ? xp.total : '–'}</span><span class="mono k">TOTAL XP</span></div>
  </div>

  <section class="earn card" aria-labelledby="earn-title">
    <h2 id="earn-title">How to earn XP</h2>
    <ul>
      <li><span>Finish a task</span><span class="mono pts">+{POINTS.task}</span></li>
      <li><span>Tick a habit</span><span class="mono pts">+{POINTS.habit}</span></li>
      <li><span>Tick all of today’s habits</span><span class="mono pts">+{POINTS.allHabits}</span></li>
    </ul>
  </section>
  <p class="soon">Badges and color themes are coming next.</p>

  <button type="button" class="btn btn-ghost out" aria-haspopup="dialog" onclick={openProfile}>Theme, About and Log out</button>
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
  .rank {
    font-weight: 700;
    letter-spacing: 0.06em;
  }
  .next {
    padding: 16px 18px;
    border-radius: 22px;
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .next-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0 12px;
  }
  .next-title {
    font-size: 16px;
    font-weight: 700;
  }
  .count {
    font-size: 13px;
    font-weight: 700;
  }
  .bar {
    height: 10px;
    margin-top: 10px;
    border-radius: 999px;
    background: rgba(18, 18, 24, 0.18);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--on-pastel);
  }
  .next p {
    margin: 8px 0 0;
    font-size: 13px;
    font-weight: 500;
  }
  .earn {
    padding: 14px 16px;
  }
  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }
  .earn ul {
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .earn li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-size: 15px;
  }
  .pts {
    flex: none;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--lavender);
    color: var(--on-pastel);
    font-size: 13px;
    font-weight: 700;
  }
  .soon {
    margin: 0;
    font-size: 14px;
    color: var(--muted);
  }
  .out {
    min-height: 48px;
    color: var(--muted);
    font-size: 15px;
    font-weight: 600;
  }
</style>
