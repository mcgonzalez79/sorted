<script>
  // Level card (Style 1 design): the level, all XP so far, and how far to the next level.
  // `info` comes from levelInfo in lib/levels.js.
  let { info, wide = false } = $props();
</script>

<section class="level" class:wide aria-label="Level">
  <div>
    <p class="mono k">LEVEL {info.level}</p>
    <p class="n">{info.xp} <span class="unit">XP</span></p>
  </div>
  <div class="rest">
    <div class="bar" aria-hidden="true"><span style:width="{info.share * 100}%"></span></div>
    <p class="line">{info.toGo} XP to level {info.level + 1}.</p>
  </div>
</section>

<style>
  .level {
    padding: 14px 16px;
    border-radius: 22px;
    background: var(--lavender);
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
  .unit {
    font-size: 15px;
    margin-left: -2px;
    letter-spacing: 0;
  }
  .rest {
    margin-top: 12px;
  }
  .bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(18, 18, 24, 0.2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--on-pastel);
    transition: width 0.4s ease;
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
    .bar span {
      transition: none;
    }
  }
</style>
