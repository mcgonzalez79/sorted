<script>
  // All the badges on the Me tab. Tapping one says how to get it and how far along it is.
  import BadgeIcon from './BadgeIcon.svelte';
  import { BADGES, progressLine } from '../lib/badges.js';
  import { badges } from '../lib/badges.svelte.js';

  let picked = $state(null);
  const badge = $derived(BADGES.find((b) => b.key === picked));
  const progress = $derived(badges.progress[picked]);
  const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
</script>

<section aria-labelledby="badges-title">
  <h2 id="badges-title">Badges</h2>
  <div class="card box">
    <div class="grid">
      {#each BADGES as b (b.key)}
        {@const earned = !!badges.earned[b.key]}
        <button type="button" class:earned aria-pressed={picked === b.key} onclick={() => (picked = picked === b.key ? null : b.key)}>
          <BadgeIcon badge={b} {earned} />
          <span>{b.name}<span class="sr-only">{earned ? ', earned' : ', not earned yet'}</span></span>
        </button>
      {/each}
    </div>
    <div class="more" aria-live="polite">
      {#if badge}
        <p>{badge.how}</p>
        {#if badges.earned[picked]}
          <p class="mono small got">EARNED {day(badges.earned[picked]).toUpperCase()}</p>
        {:else if progress}
          <div class="bar" aria-hidden="true"><span style:width="{Math.min(1, progress.have / progress.need) * 100}%"></span></div>
          <p class="small">{progressLine(badge, progress)}</p>
        {/if}
      {:else}
        <p class="small">Tap a badge to see how to get it.</p>
      {/if}
    </div>
  </div>
</section>

<style>
  h2 {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 600;
  }
  .box {
    padding: 10px 6px 14px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
  }
  button {
    padding: 8px 2px;
    border: 0;
    border-radius: 16px;
    background: none;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    text-align: center;
    cursor: pointer;
  }
  .earned {
    color: var(--ink);
  }
  button[aria-pressed='true'] {
    background: var(--bg);
  }
  .more {
    margin: 10px 8px 0;
    padding-top: 12px;
    border-top: 1.5px solid var(--line);
  }
  p {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
  }
  .small {
    font-size: 13px;
    color: var(--muted);
  }
  .got {
    margin-top: 4px;
    font-weight: 700;
    color: var(--good);
  }
  .bar {
    height: 8px;
    margin: 8px 0 6px;
    border-radius: 999px;
    background: var(--line);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--ink);
  }
</style>
