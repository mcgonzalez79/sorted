<script>
  // New Year's version of the header shapes: a party hat, a firework and a sign with the
  // new year on it. Drawn on the same 120 x 96 box as Shapes.svelte.
  const now = new Date();
  // Seen early (the preview, in December), the sign shows the year that's coming.
  const year = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
  const RAYS = Array.from({ length: 10 }, (_, i) => i * 36);
</script>

<svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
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
