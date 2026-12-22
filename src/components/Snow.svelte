<script>
  // Snow for the Christmas progress card: a cap along the top edge, and falling flakes
  // once everything is done. The card needs position: relative and overflow: hidden.
  let { falling = false } = $props();

  // Each flake falls from just above the card to just below it, starting partway down so
  // the snow is spread out from the first moment. With reduced motion they stay put.
  // x (% of the card), resting y (px), radius, seconds to fall
  const FLAKES = [
    [42, 44, 3, 8], [46, 72, 2.5, 10], [54, 50, 2, 9], [53, 86, 2.5, 7], [43, 90, 2, 11], [73, 40, 2.5, 9], [81, 46, 2, 8],
    [89, 36, 3, 10], [96, 48, 2, 7], [9, 117, 2.5, 9], [24, 114, 2, 11], [39, 118, 2.5, 8], [56, 115, 2, 10],
  ];
</script>

{#if falling}
  <svg class="flakes" aria-hidden="true">
    {#each FLAKES as [x, y, r, s], i (i)}
      <circle cx="{x}%" cy={y} {r} style:--y="{y}px" style:animation-duration="{s}s" style:animation-delay="{-((i * 0.382) % 1) * s}s" />
    {/each}
  </svg>
{/if}
<svg class="cap" viewBox="0 0 350 24" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 0H350V13C338 22 326 20 316 12C304 5 296 9 286 15C272 24 256 22 246 13C234 5 222 8 212 12C198 18 190 17 180 11C166 4 156 9 146 16C132 25 116 21 106 12C96 5 84 8 74 13C60 20 48 19 38 12C24 5 12 9 0 16Z" />
</svg>

<style>
  svg {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    fill: #fff;
    pointer-events: none;
  }
  .cap {
    height: 24px;
  }
  .flakes {
    height: 100%;
  }
  circle {
    opacity: 0.55;
    animation: fall linear infinite;
  }
  @keyframes fall {
    from {
      transform: translateY(calc(-6px - var(--y)));
    }
    to {
      transform: translateY(calc(136px - var(--y)));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    circle {
      animation: none;
    }
  }
</style>
