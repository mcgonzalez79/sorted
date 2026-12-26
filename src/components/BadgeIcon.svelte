<script>
  // One badge as a medal: its own shape, colors and picture, with the number to reach on a
  // banner. Before it's earned, the same medal, faded. `size` is the width in px.
  let { badge, earned = true, size = 72 } = $props();

  // Points on a circle around the middle of the medal, in and out in turn when r2 is given
  function points(n, r1, r2 = r1, turn = 0) {
    const count = r2 === r1 ? n : n * 2;
    return Array.from({ length: count }, (_, i) => {
      const a = ((i / count) * 360 + turn - 90) * (Math.PI / 180);
      const r = i % 2 && r2 !== r1 ? r2 : r1;
      return `${(40 + r * Math.cos(a)).toFixed(1)},${(38 + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  }
  const SHAPES = {
    flower: points(12, 34, 29),
    hexagon: points(6, 34),
    sun: points(16, 35, 27),
    octagon: points(8, 34, 34, 22.5),
    star: points(5, 37, 25),
    shield: '10,10 26,10 40,4 54,10 70,10 70,40 60,60 40,72 20,60 10,40',
    round: points(28, 33),
    diamond: points(4, 37, 30),
  };
  const shape = $derived(SHAPES[badge.shape]);
</script>

<svg class="medal" class:locked={!earned} viewBox="0 0 80 88" width={size} height={size * 1.1} style:--color={badge.color} style:--deep={badge.deep} aria-hidden="true">
  <polygon points={shape} class="rim" />
  <polygon points={shape} class="face" transform="translate(40 38) scale(.83) translate(-40 -38)" />
  <path d="M19 32Q22 18 36 15" class="gloss" />
  <g class="art" transform="translate(40 34) scale(1.35) translate(-12 -12)">
    {#if badge.key === 'tasks-10'}
      <path d="M5 12l5 5 9-10" />
    {:else if badge.key === 'school-10'}
      <path d="M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13" />
    {:else if badge.key === 'habits-7'}
      <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-8z" />
    {:else if badge.key === 'early-3'}
      <path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5v3.5M4.5 9l2 2M19.5 9l-2 2" />
    {:else if badge.key === 'sweep-7'}
      <path d="M11 4l1.9 5.6 5.6 1.9-5.6 1.9L11 19l-1.9-5.6-5.6-1.9 5.6-1.9zM19 3v4M17 5h4M19.5 16v3M18 17.5h3" />
    {:else if badge.key === 'level-5'}
      <path d="M13 3L6 13h5l-1 8 8-11h-5.5z" />
    {:else if badge.key === 'habits-30'}
      <rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" />
    {:else}
      <path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 15v4M8 19h8" />
    {/if}
  </g>
  <path d="M10 63l-6 5 6 5h8V63zM70 63l6 5-6 5h-8V63z" class="tail" />
  <rect x="14" y="60" width="52" height="18" rx="5" class="banner" />
  <text x="40" y="73.5" text-anchor="middle">{badge.mark}</text>
</svg>

<style>
  .medal {
    display: block;
    flex: none;
    overflow: visible;
  }
  .rim,
  .face {
    stroke-width: 5;
    stroke-linejoin: round;
  }
  .rim {
    fill: var(--deep);
    stroke: var(--deep);
  }
  .face {
    fill: var(--color);
    stroke: var(--color);
  }
  .gloss {
    fill: none;
    stroke: #fff;
    stroke-width: 4;
    stroke-linecap: round;
    opacity: 0.7;
  }
  .art {
    fill: none;
    stroke: #1c1b29;
    stroke-width: 2.1;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .tail {
    fill: var(--deep);
    filter: brightness(0.75);
  }
  .banner {
    fill: var(--deep);
    stroke: var(--medal-edge, var(--card));
    stroke-width: 2;
  }
  text {
    fill: #fff;
    font: 700 13px var(--font-mono);
  }
  /* Not earned yet: a faded version of the same medal */
  .locked {
    opacity: 0.42;
    filter: saturate(0.55);
  }
  :global([data-theme='dark']) .locked {
    opacity: 0.6;
  }
  .locked .gloss,
  .locked .tail {
    display: none;
  }
</style>
