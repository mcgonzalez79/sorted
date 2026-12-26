<script>
  // All the badges on the Me tab, as medals. Tapping one says how to get it and how far along it
  // is; until then the card talks about the one that's closest.
  import BadgeIcon from './BadgeIcon.svelte';
  import { BADGES, badgeOf, nextBadge, progressLine } from '../lib/badges.js';
  import { badges } from '../lib/badges.svelte.js';
  import { rewardsOf } from '../lib/looks.js';
  import { profile } from '../lib/profile.svelte.js';

  let picked = $state(null);
  const next = $derived(nextBadge(badges.earned, badges.progress));
  const badge = $derived(badgeOf(picked) || next);
  const progress = $derived(badges.progress[badge?.key]);
  const reward = $derived(badge && profile.canDress ? rewardsOf([badge.key]).map((r) => r.name).join(', ') : '');
  const count = $derived(BADGES.filter((b) => badges.earned[b.key]).length);
  const share = (key) => {
    const p = badges.progress[key];
    return p ? Math.min(1, p.have / p.need) * 100 : 0;
  };
  const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
</script>

<section aria-labelledby="badges-title">
  <div class="head">
    <h2 id="badges-title">Badges</h2>
    <span class="mono count">{count} OF {BADGES.length}</span>
  </div>
  <div class="card box">
    <div class="grid">
      {#each BADGES as b (b.key)}
        {@const earned = !!badges.earned[b.key]}
        <button type="button" class:earned aria-pressed={picked === b.key} onclick={() => (picked = picked === b.key ? null : b.key)}>
          <BadgeIcon badge={b} {earned} />
          <span class="name">{b.name}<span class="sr-only">{earned ? ', earned' : ', not earned yet'}</span></span>
          {#if !earned}<span class="mini" aria-hidden="true"><span style:width="{share(b.key)}%"></span></span>{/if}
        </button>
      {/each}
    </div>
    <div class="more" aria-live="polite">
      {#if badge}
        <BadgeIcon {badge} earned={!!badges.earned[badge.key]} size={60} />
        <div class="words">
          <p class="mono k">{badges.earned[badge.key] ? `EARNED ${day(badges.earned[badge.key]).toUpperCase()}` : badge === next ? 'CLOSEST' : 'TO EARN'}</p>
          <p class="title">{badge.name}</p>
          <p class="how">{badge.how}</p>
          {#if reward}<p class="how">Avatar reward: <b>{reward}</b></p>{/if}
          {#if !badges.earned[badge.key] && progress}
            <div class="bar" aria-hidden="true"><span style:width="{share(badge.key)}%"></span></div>
            <p class="small">{progressLine(badge, progress)}</p>
          {/if}
        </div>
      {:else}
        <p class="title">You have every badge. Legend.</p>
      {/if}
    </div>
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
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px 2px;
  }
  button {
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
  button :global(.medal) {
    width: min(72px, 100%);
    height: auto;
  }
  button[aria-pressed='true'] {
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
  .more {
    margin: 8px 6px 0;
    padding: 14px 6px 8px;
    border-top: 1.5px solid var(--line);
    display: flex;
    align-items: center;
    gap: 14px;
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
