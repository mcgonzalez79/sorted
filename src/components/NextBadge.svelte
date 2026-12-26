<script>
  // The badge that's closest, on the Today tab. Tapping it opens the Me tab.
  import BadgeIcon from './BadgeIcon.svelte';
  import { nextBadge, progressLine } from '../lib/badges.js';
  import { badges } from '../lib/badges.svelte.js';
  import { rewardsOf } from '../lib/looks.js';
  import { profile } from '../lib/profile.svelte.js';
  import { goTo } from '../lib/tab.svelte.js';

  const badge = $derived(nextBadge(badges.earned, badges.progress));
  const progress = $derived(badges.progress[badge?.key]);
  const reward = $derived(badge && profile.canDress ? rewardsOf([badge.key]).map((r) => r.name).join(', ') : '');
</script>

{#if badges.loaded && badge && progress}
  <button type="button" class="card next" onclick={() => goTo('me')}>
    <BadgeIcon {badge} size={56} />
    <span class="words">
      <span class="mono k">NEXT BADGE</span>
      <span class="name">{badge.name}</span>
      <span class="bar" aria-hidden="true"><span style:width="{Math.min(1, progress.have / progress.need) * 100}%" style:background={badge.deep}></span></span>
      <span class="small">{progressLine(badge, progress)}{reward ? ` · Unlocks: ${reward}` : ''}</span>
    </span>
  </button>
{/if}

<style>
  .next {
    width: 100%;
    padding: 12px 16px;
    border: 0;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 14px;
    text-align: left;
    cursor: pointer;
  }
  .words {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .k {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  .name {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.25;
  }
  .bar {
    height: 8px;
    margin: 6px 0 4px;
    border-radius: 999px;
    background: var(--line);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 999px;
  }
  :global([data-theme='dark']) .bar span {
    filter: brightness(1.7);
  }
  .small {
    font-size: 13px;
    color: var(--muted);
  }
</style>
