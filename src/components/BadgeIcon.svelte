<script>
  // One badge's square: in color once it's earned, a dashed outline with a lock before that
  // (Style 1 design).
  let { badge, earned = true } = $props();
</script>

<span class="tile" class:locked={!earned} style:--color={badge.color} aria-hidden="true">
  <svg viewBox="0 0 24 24">
    {#if !earned}
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    {:else if badge.key === 'tasks-10'}
      <path d="M5 12l5 5 9-10" />
    {:else if badge.key === 'school-10'}
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M4 19a2 2 0 0 0 2 2h13" />
    {:else if badge.key === 'habits-7'}
      <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-8z" />
    {:else if badge.key === 'early-3'}
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    {:else if badge.key === 'sweep-7'}
      <path d="M12 3l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" /><path d="M19 3v4M17 5h4" />
    {:else if badge.key === 'level-5'}
      <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />
    {:else if badge.key === 'habits-30'}
      <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4" />
    {:else}
      <path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 15v5M8 20h8" />
    {/if}
  </svg>
</span>

<style>
  .tile {
    width: 56px;
    height: 56px;
    flex: none;
    border-radius: 18px;
    background: var(--color);
    color: var(--on-pastel);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .tile.locked {
    background: transparent;
    border: 1.5px dashed var(--dash);
    color: var(--muted);
  }
  svg {
    width: 26px;
    height: 26px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .locked svg {
    width: 22px;
    height: 22px;
  }
</style>
