<script>
  // Streak card (Style 1 design): how many days had a habit ticked, and seven bars that
  // fill up and start over each week. `streak` comes from habitStreak in lib/habits.js.
  let { streak, wide = false } = $props();
</script>

<section class="streak" class:wide aria-label="Streak">
  <div>
    <p class="mono k">STREAK{streak.paused ? ' · PAUSED' : ''}</p>
    <p class="n">{streak.label}</p>
  </div>
  <div class="rest">
    <div class="bars" aria-hidden="true">
      {#each Array(7) as _, i (i)}<span class:on={i < streak.bars}></span>{/each}
    </div>
    <p class="line">{streak.line}</p>
  </div>
</section>

<style>
  .streak {
    padding: 14px 16px;
    border-radius: 22px;
    background: var(--butter);
    color: var(--on-pastel);
    min-width: 0;
  }
  p {
    margin: 0;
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
    white-space: nowrap;
  }
  .rest {
    margin-top: 12px;
  }
  .bars {
    display: flex;
    gap: 4px;
  }
  .bars span {
    flex: 1;
    height: 8px;
    border-radius: 4px;
    background: rgba(18, 18, 24, 0.2);
    transition: background-color 0.2s;
  }
  .bars span.on {
    background: var(--on-pastel);
  }
  .line {
    margin-top: 8px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.3;
  }
  .wide {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .wide .rest {
    flex: 1;
    min-width: 0;
    margin-top: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .bars span {
      transition: none;
    }
  }
</style>
