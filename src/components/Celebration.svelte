<script>
  // The big celebration (Style 1 design): full screen when the whole day is done ("All sorted"),
  // a new level is reached or a badge is earned (milestone 8). lib/celebrate.svelte.js decides when.
  import Avatar from './Avatar.svelte';
  import BadgeIcon from './BadgeIcon.svelte';
  import LookSwatch from './LookSwatch.svelte';
  import LevelCard from './LevelCard.svelte';
  import StreakCard from './StreakCard.svelte';
  import { celebration, clearCelebration } from '../lib/celebrate.svelte.js';
  import { bitsFor } from '../lib/holidayBits.js';
  import { habitStreak } from '../lib/habits.js';
  import { POINTS, levelInfo, titleOf } from '../lib/levels.js';
  import { profile, initialOf, saveLook, wearAvatar } from '../lib/profile.svelte.js';
  import { dress } from '../lib/avatar.js';
  import { goTo } from '../lib/tab.svelte.js';
  import { tasks } from '../lib/tasks.svelte.js';
  import { theme } from '../lib/theme.svelte.js';
  import { dayTag } from '../lib/today.js';
  import { xp } from '../lib/xp.svelte.js';

  let { today } = $props();
  let dialog;

  const party = $derived(celebration.party);
  const info = $derived(levelInfo(xp.total));
  const streak = $derived(
    habitStreak(tasks.items, { pastDays: tasks.pastDays, lastDay: tasks.lastDay, tickedToday: tasks.checkedToday.length > 0 }, today),
  );
  // One badge and nothing else: it gets the whole stage
  const solo = $derived(party && !party.day && !party.newLevel && party.badges.length === 1 ? party.badges[0] : null);
  const title = $derived.by(() => {
    if (party?.day) return theme.holiday?.allDone || 'All\nsorted.';
    if (party?.newLevel) return `Level ${party.newLevel}.`;
    return solo ? `${solo.name}.` : 'New badges.';
  });

  let failed = $state(false);
  const isOn = (u) => (u.kind === 'look' ? theme.look : profile.avatar[u.part]) === u.key;
  async function putOn(u) {
    failed = false;
    if (u.kind === 'avatar') wearAvatar({ [u.part]: u.key }, () => (failed = true));
    else failed = !(await saveLook(u.key));
  }

  // White pieces vanish on a light page, so they're left out here (they stay on the cards).
  const bits = $derived.by(() => {
    const b = bitsFor(theme.holiday, theme.drawn);
    return b && { ...b, colors: b.colors.filter((c) => c !== '#ffffff') };
  });

  $effect(() => {
    if (party && !dialog.open) dialog.showModal();
    if (!party && dialog.open) dialog.close();
  });

  function leave() {
    failed = false;
    if (party.day) goTo('today');
    clearCelebration();
  }

  const COLORS = ['var(--pink)', 'var(--blue)', 'var(--lavender)', 'var(--mint)', 'var(--butter)', 'var(--peach)'];
  // Where each piece lands: left (%), top (% of the space above the words), width, height, turn
  const PIECES = [
    [42, 18, 14, 26, -54], [9, 84, 18, 10, -14], [76, 8, 18, 10, -56], [11, 46, 14, 10, -30], [27, 66, 14, 10, 45],
    [68, 24, 10, 26, 20], [82, 40, 18, 26, -10], [5, 22, 10, 26, 49], [19, 30, 14, 10, 9], [15, 62, 14, 26, 44],
    [91, 20, 10, 26, 13], [84, 62, 14, 10, 10], [94, 48, 18, 10, 19], [28, 48, 18, 26, -6], [43, 46, 18, 22, -14],
    [36, 28, 10, 26, 39], [31, 10, 18, 22, 7], [66, 84, 14, 26, -3], [39, 78, 10, 10, 5], [55, 14, 14, 10, 59],
    [62, 50, 10, 26, -51], [74, 68, 14, 22, 28],
  ];
</script>

<dialog bind:this={dialog} aria-labelledby="party-title" onclose={clearCelebration}>
  {#if party}
    <div class="page">
      <div class="sky" class:small={solo} aria-hidden="true">
        {#each PIECES as [x, y, w, h, turn], i (i)}
          {#if bits}
            <svg
              viewBox="-9 -9 18 18"
              width={22 + w}
              style:left="{x}%"
              style:top="{y}%"
              style:transform="rotate({turn / 2}deg)"
              style:animation-delay="{i * 40}ms"><path d={bits.path} fill={bits.colors[i % bits.colors.length]} /></svg>
          {:else}
          <span
            style:left="{x}%"
            style:top="{y}%"
            style:width="{w}px"
            style:height="{h}px"
            style:background={COLORS[i % COLORS.length]}
            style:transform="rotate({turn}deg)"
            style:animation-delay="{i * 40}ms"
          ></span>
          {/if}
        {/each}
      </div>

      {#if solo}<div class="stage"><BadgeIcon badge={solo} size={180} /></div>{/if}

      <p class="mono kicker">{solo ? 'NEW BADGE · ' : ''}{dayTag(today)}{party.day ? ` · ${party.total}/${party.total}` : ''}</p>
      <h1 id="party-title" class:long={title.length > 14}>{title}</h1>
      {#if party.day}
        <p class="line">Everything for today is done. You crushed it.</p>
        {#if party.newLevel}
          <p class="up"><span class="mono">LEVEL UP</span> You’re level {party.newLevel} now: {titleOf(party.newLevel)}.</p>
        {/if}
      {:else if party.newLevel}
        <p class="line">You’re a {titleOf(party.newLevel)} now. Next up: {info.nextTitle}.</p>
      {:else}
        <p class="line">Yours to keep. See your badges on the Me tab.</p>
      {/if}

      {#if (party.badges.length && !solo) || (party.unlocks.length && profile.canDress)}
        <ul class="got">
          {#each solo ? [] : party.badges as b (b.key)}
            <li class="card">
              <BadgeIcon badge={b} size={64} />
              <div class="what"><p class="mono k">NEW BADGE</p><p class="what-name">{b.name}</p></div>
            </li>
          {/each}
          {#if profile.canDress}
            {#each party.unlocks as u (u.kind + u.key)}
              <li class="card">
                {#if u.kind === 'look'}
                  <span class="pic"><LookSwatch look={u} /></span>
                {:else}
                  <span class="pic face"><Avatar initial={initialOf(profile.name)} avatar={dress(profile.avatar, { [u.part]: u.key })} /></span>
                {/if}
                <div class="what">
                  <p class="mono k">{u.badge ? 'BADGE REWARD' : 'UNLOCKED'}</p>
                  <p class="what-name">{u.kind === 'look' ? `${u.name} theme` : u.name}</p>
                </div>
                <button type="button" class="wear" disabled={isOn(u)} aria-label={isOn(u) ? `${u.name} is on` : `Put on ${u.name}`} onclick={() => putOn(u)}>
                  {isOn(u) ? 'It’s on' : 'Put it on'}
                </button>
              </li>
            {/each}
          {/if}
        </ul>
        {#if failed}<p class="line" role="alert">Couldn’t save that. You can pick it on the Me tab later.</p>{/if}
      {/if}

      <div class="cards">
        {#if party.day && party.bonus}
          <section class="bonus" aria-label="Bonus">
            <p class="mono k">HABIT BONUS</p>
            <p class="n">+{POINTS.allHabits} XP</p>
            <p class="small">Level {info.level + 1} is {info.toGo} XP away.</p>
          </section>
        {:else if xp.loaded}
          <LevelCard {info} />
        {/if}
        {#if streak.days}<StreakCard {streak} />{/if}
      </div>

      <button type="button" class="btn back" onclick={leave}>{party.day ? 'Back to today' : 'Keep going'}</button>
    </div>
  {/if}
</dialog>

<style>
  dialog {
    width: 100%;
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: var(--bg);
    color: var(--ink);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  dialog[open] {
    animation: appear 0.2s ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
    }
  }
  .page {
    max-width: 520px;
    min-height: 100%;
    margin: 0 auto;
    padding: calc(16px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  /* The confetti takes the space above the words, and shrinks first on a short screen. */
  .sky {
    position: relative;
    flex: 0 1 260px;
    min-height: 120px;
  }
  .sky.small {
    flex-basis: 120px;
  }
  .stage {
    --medal-edge: var(--bg);
    align-self: center;
    margin-bottom: 18px;
    animation: land 0.6s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  @keyframes land {
    from {
      transform: scale(0.2) rotate(-25deg);
      opacity: 0;
    }
  }
  .sky span,
  .sky svg {
    position: absolute;
    border-radius: 5px;
    animation: fall 1.4s ease-out both;
  }
  @keyframes fall {
    from {
      transform: translateY(-120px) rotate(0deg);
      opacity: 0;
    }
  }
  p {
    margin: 0;
  }
  .kicker {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  h1 {
    margin: 0;
    font-size: 56px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 0.95;
    white-space: pre-line;
  }
  h1.long {
    font-size: 40px;
    line-height: 1.02;
  }
  .line {
    font-size: 17px;
    font-weight: 500;
    text-wrap: balance;
    color: var(--muted);
  }
  .up {
    padding: 12px 16px;
    border-radius: 18px;
    background: var(--lavender);
    color: var(--on-pastel);
    font-size: 15px;
    font-weight: 600;
  }
  .up .mono {
    display: block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .got {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .got li {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .got .k {
    color: var(--muted);
  }
  .what {
    flex: 1;
    min-width: 0;
  }
  .what-name {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.2;
  }
  .pic {
    flex: none;
    width: 64px;
  }
  .face {
    width: 48px;
    height: 48px;
    margin: 10px 8px 0; /* room for the hats */
    border-radius: 16px;
    background: var(--butter);
    color: var(--on-pastel);
    font-size: 21px;
    font-weight: 700;
  }
  .wear {
    flex: none;
    min-height: 48px;
    padding: 0 14px;
    border: 0;
    border-radius: 14px;
    background: var(--lavender);
    color: var(--on-pastel);
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }
  .wear:disabled {
    background: transparent;
    color: var(--good);
    cursor: default;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 12px;
  }
  .bonus {
    padding: 14px 16px;
    border-radius: 22px;
    background: var(--mint);
    color: var(--on-pastel);
  }
  .k {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .n {
    margin-top: 6px;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .small {
    margin-top: 8px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.3;
  }
  .back {
    flex: none;
    margin-top: 8px;
    background: var(--pink);
    color: var(--on-pastel);
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open],
    .stage,
    .sky span,
    .sky svg {
      animation: none;
    }
  }
</style>
