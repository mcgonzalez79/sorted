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
  // The pictures, on a 24 x 24 grid
  const ART = {
    'tasks-1': 'M6 21V4M6 5h12l-3 3.5 3 3.5H6',
    'habits-1': 'M12 21v-9M12 14c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z',
    'sweep-1': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 13.5q4 4.5 8 0M9 9v.5M15 9v.5',
    'tasks-10': 'M5 12l5 5 9-10',
    'school-10': 'M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13',
    'habits-7': 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-8z',
    'early-3': 'M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5v3.5M4.5 9l2 2M19.5 9l-2 2',
    'level-5': 'M13 3L6 13h5l-1 8 8-11h-5.5z',
    'busy-5': 'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 11v3.5l2.5 1.5M10 3h4M12 3v4',
    'home-10': 'M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6',
    'fun-10': 'M8 8h8a5 5 0 0 1 0 10c-2 0-2.5-2-4-2s-2 2-4 2A5 5 0 0 1 8 8zM8 11v4M6 13h4M15.5 12v.1M17.5 14v.1',
    'me-10': 'M12 20.5C5 15.5 3 12 3 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.8c0 3.2-2 6.7-9 11.7z',
    'weekend-5': 'M2 9h20M4 9v2.5a3.5 3.5 0 0 0 7 0V9M13 9v2.5a3.5 3.5 0 0 0 7 0V9M9 18q3 2 6 0',
    'sweep-7': 'M11 4l1.9 5.6 5.6 1.9-5.6 1.9L11 19l-1.9-5.6-5.6-1.9 5.6-1.9zM19 3v4M17 5h4M19.5 16v3M18 17.5h3',
    'tasks-50': 'M2 13l4.5 4.5L15 8M11.5 16.5l1 1L22 7',
    'habits-30': 'M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
    'tasks-100': 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 15v4M8 19h8',
    'early-10': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19',
    'school-50': 'M12 5L2 10l10 5 10-5zM6 12.5V17c3 3 9 3 12 0v-4.5M22 10v6',
    'home-50': 'M3 11l9-8 9 8M5.5 9.5V20h13V9.5M12 17.5c-3-2-4-3.3-4-4.8a2 2 0 0 1 4-.7 2 2 0 0 1 4 .7c0 1.5-1 2.8-4 4.8z',
    'sweep-30': 'M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10zM18 3v5M15.5 5.5h5',
    'habits-100': 'M7 4h10l4 6-9 11L3 10zM3 10h18M9 10l3 11 3-11M9 10l3-6 3 6',
    'tasks-250': 'M2 20l7-10 4 5.5L15.5 12 22 20zM9 10V3h6l-2 2 2 2H9',
    'level-10': 'M12 2.5c4 3 5 7.5 4 12.5H8c-1-5 0-9.5 4-12.5zM8 11l-3.5 4v3L8 16M16 11l3.5 4v3L16 16M12 8v2M10 18v2.5M14 18v2.5',
  };
  const shape = $derived(SHAPES[badge.shape]);
</script>

<svg class="medal" class:locked={!earned} viewBox="0 0 80 88" width={size} height={size * 1.1} style:--color={badge.color} style:--deep={badge.deep} aria-hidden="true">
  <polygon points={shape} class="rim" />
  <polygon points={shape} class="face" transform="translate(40 38) scale(.83) translate(-40 -38)" />
  <path d="M19 32Q22 18 36 15" class="gloss" />
  <g class="art" transform="translate(40 34) scale(1.35) translate(-12 -12)">
    <path d={ART[badge.key]} />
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
