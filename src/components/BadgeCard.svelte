<script>
  // All the badges on the Me tab, as medals, eight to a page: swipe or use the arrows. Under them
  // is how to get one and how far along it is: the one that was tapped, or else the page's closest.
  import { onMount } from 'svelte';
  import BadgeIcon from './BadgeIcon.svelte';
  import { knownBadges, nextBadge, progressLine } from '../lib/badges.js';
  import { badges } from '../lib/badges.svelte.js';
  import { rewardsOf } from '../lib/looks.js';
  import { profile } from '../lib/profile.svelte.js';

  const list = $derived(knownBadges(badges.progress));
  const pages = $derived(Array.from({ length: Math.ceil(list.length / 8) }, (_, i) => list.slice(i * 8, i * 8 + 8)));
  const next = $derived(nextBadge(badges.earned, badges.progress));
  const count = $derived(list.filter((b) => badges.earned[b.key]).length);

  let strip;
  let at = $state(0); // the page on screen
  let moving = false; // on the way to a page the arrows asked for, so the ones in between don't count
  let picked = $state(null);

  const page = $derived(pages[at] || []);
  const badge = $derived(page.find((b) => b.key === picked) || nextBadge(badges.earned, badges.progress, page) || page[0]);
  const earned = $derived(badges.earned[badge?.key]);
  const progress = $derived(badges.progress[badge?.key]);
  const reward = $derived(badge && profile.canDress ? rewardsOf([badge.key]).map((r) => r.name).join(', ') : '');
  const share = (key) => {
    const p = badges.progress[key];
    return p ? Math.min(1, p.have / p.need) * 100 : 0;
  };
  const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  function goTo(i, behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') {
    at = i;
    moving = behavior === 'smooth';
    strip.scrollTo({ left: i * strip.clientWidth, behavior });
  }

  function onscroll() {
    const i = Math.round(strip.scrollLeft / strip.clientWidth);
    if (i === at) moving = false;
    else if (!moving) at = i;
  }

  const byHand = () => (moving = false);

  onMount(() => {
    goTo(Math.max(0, pages.findIndex((p) => p.includes(next))), 'instant');
    // Keep the same page when the width changes, such as when the phone is turned
    const watch = new ResizeObserver(() => goTo(at, 'instant'));
    watch.observe(strip);
    return () => watch.disconnect();
  });
</script>

<section aria-labelledby="badges-title">
  <div class="head">
    <h2 id="badges-title">Badges</h2>
    <span class="mono count">{count} OF {list.length}</span>
  </div>
  <div class="card box">
    <div class="strip" bind:this={strip} {onscroll} onpointerdown={byHand} onwheel={byHand} role="group" aria-label="Badges">
      {#each pages as p, i (i)}
        <div class="grid" inert={i !== at}>
          {#each p as b (b.key)}
            {@const has = !!badges.earned[b.key]}
            <button type="button" class="medal-button" class:earned={has} aria-pressed={badge === b} onclick={() => (picked = b.key)}>
              <BadgeIcon badge={b} earned={has} />
              <span class="name">{b.name}<span class="sr-only">{has ? ', earned' : ', not earned yet'}</span></span>
              {#if !has}<span class="mini" aria-hidden="true"><span style:width="{share(b.key)}%"></span></span>{/if}
            </button>
          {/each}
        </div>
      {/each}
    </div>
    {#if pages.length > 1}
      <div class="turn">
        <button type="button" class="arrow" aria-label="Previous page of badges" disabled={at === 0} onclick={() => goTo(at - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span class="dots" aria-hidden="true">{#each pages as p, i (i)}<span class:on={at === i}></span>{/each}</span>
        <button type="button" class="arrow" aria-label="Next page of badges" disabled={at === pages.length - 1} onclick={() => goTo(at + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    {/if}
    {#if badge}
      <div class="more" aria-live="polite">
        <BadgeIcon {badge} earned={!!earned} size={60} />
        <div class="words">
          <p class="mono k">{earned ? `EARNED ${day(earned).toUpperCase()}` : badge === next ? 'CLOSEST' : 'TO EARN'}</p>
          <p class="title">{badge.name}</p>
          <p class="how">{badge.how}</p>
          {#if reward}<p class="how">Avatar reward: <b>{reward}</b></p>{/if}
          {#if !earned && progress}
            <div class="bar" aria-hidden="true"><span style:width="{share(badge.key)}%"></span></div>
            <p class="small">{progressLine(badge, progress)}</p>
          {/if}
        </div>
      </div>
    {/if}
  </div>
</section>

<style>
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 10px;
  }
  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .count {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--muted);
  }
  .box {
    padding: 12px 6px 8px;
  }
  .grid {
    flex: 0 0 100%;
    box-sizing: border-box;
    align-content: start;
    scroll-snap-align: start;
    scroll-snap-stop: always;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px 2px;
  }
  .medal-button {
    min-width: 0;
    padding: 8px 2px;
    border: 0;
    border-radius: 16px;
    background: none;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
    cursor: pointer;
  }
  .medal-button :global(.medal) {
    width: min(72px, 100%);
    height: auto;
  }
  .medal-button[aria-pressed='true'] {
    outline: 2px solid var(--dash);
    outline-offset: -2px;
  }
  .earned {
    color: var(--ink);
  }
  .name {
    font-size: 12px;
    font-weight: 700;
    line-height: 1.2;
  }
  .mini,
  .bar {
    display: block;
    border-radius: 999px;
    background: var(--line);
    overflow: hidden;
  }
  .mini {
    width: 44px;
    height: 5px;
    margin-top: auto;
  }
  .mini span,
  .bar span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--ink);
  }
  .strip {
    position: relative; /* keeps the hidden words of the other pages from widening the screen */
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .strip::-webkit-scrollbar {
    display: none;
  }
  .more {
    min-height: 136px; /* so the page doesn't jump between badges */
    margin: 0 6px;
    padding: 14px 6px 8px;
    border-top: 1.5px solid var(--line);
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .turn {
    padding: 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .arrow {
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 16px;
    background: none;
    color: var(--ink);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .arrow:disabled {
    opacity: 0.25;
    cursor: default;
  }
  .arrow svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .dots {
    display: flex;
    gap: 7px;
  }
  .dots span {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: var(--dash);
    opacity: 0.6;
  }
  .dots .on {
    width: 18px;
    background: var(--ink);
    opacity: 1;
  }
  .words {
    flex: 1;
    min-width: 0;
  }
  p {
    margin: 0;
  }
  .k {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  .title {
    font-size: 18px;
    font-weight: 700;
    line-height: 1.2;
  }
  .how {
    margin-top: 2px;
    font-size: 14px;
    font-weight: 500;
  }
  .bar {
    height: 8px;
    margin: 8px 0 4px;
  }
  .small {
    font-size: 13px;
    color: var(--muted);
  }
</style>
