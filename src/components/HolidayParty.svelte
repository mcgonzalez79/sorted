<script>
  // New Year's version of the header shapes: a party hat, a firework and a sign with the
  // new year on it. On New Year's Eve: a clock near midnight, a moon and the old year.
  // Drawn on the same 120 x 96 box as Shapes.svelte.
  let { eve = false } = $props();

  const now = new Date();
  // Seen early (the preview, in December), the sign shows the year that's coming.
  const year = $derived(now.getFullYear() + (!eve && now.getMonth() === 11 ? 1 : 0));
  const RAYS = Array.from({ length: 10 }, (_, i) => i * 36);
</script>

<svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
  {#if eve}
    <g transform="translate(14 34)" stroke-linecap="round">
      <circle r="22" fill="#fff" stroke="#8b5cf6" stroke-width="6" />
      <path d="M0 -15v1M15 0h-1M0 15v-1M-15 0h1" stroke="#1d1b4b" stroke-width="3" />
      <path d="M0 0L-1 -9" stroke="#1d1b4b" stroke-width="4.5" />
      <path d="M0 0L-6.5 -12" stroke="#ff6f9c" stroke-width="3" />
      <circle r="3" fill="#1d1b4b" />
    </g>
    <path d="M102 3A18 18 0 1 0 117 30A15 15 0 0 1 102 3Z" fill="#ffc93d" />
  {:else}
    <g transform="rotate(-20 24 40)">
      <path d="M25 6L46 56Q25 65 4 56Z" fill="#8b5cf6" stroke="#8b5cf6" stroke-width="4" stroke-linejoin="round" />
      <path d="M19 21l13 3M13 35l24 5M8 49l33 7" stroke="#ffd36b" stroke-width="5" stroke-linecap="round" />
      <circle cx="25" cy="5" r="7" fill="#ff8fb1" />
    </g>
    <g transform="translate(97 22)" stroke-linecap="round" stroke-width="4">
      {#each RAYS as a, i (a)}
        <path d="M0 -8V{i % 2 ? -15 : -20}" transform="rotate({a})" stroke={i % 2 ? '#ffc93d' : '#ff6f9c'} />
      {/each}
    </g>
  {/if}
  <g transform="rotate(8 74 64)">
    <rect x="34" y="40" width="80" height="50" rx="14" fill="#ffd36b" />
    <text x="74" y="82" text-anchor="middle" fill="#1d1b4b">{year}</text>
  </g>
</svg>

<style>
  svg {
    display: block;
    overflow: visible;
  }
  text {
    font: 700 28px var(--font-ui);
  }
</style>
