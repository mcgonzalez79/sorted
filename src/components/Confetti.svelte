<script>
  // Confetti for a holiday's progress card: a sprinkle along the top edge, and falling
  // pieces once everything is done. The card needs position: relative and overflow: hidden.
  // `sprinkle={false}` leaves out the top edge. `bits` (lib/holidayBits.js) swaps the plain pieces for the holiday's own shapes.
  let { falling = false, bits = null, sprinkle = true } = $props();

  const COLORS = $derived(bits?.colors || ['#ffd36b', '#ff8fb1', '#8fd3ff', '#a6ebc9', '#c9b6ff']);
  // x (%), y (px), turn (degrees)
  const TOP = [
    [3, 14, 20], [10, 6, -35], [17, 17, 60], [25, 8, 10], [33, 15, -20], [41, 5, 45], [49, 14, -60],
    [57, 7, 25], [65, 16, -10], [73, 6, 70], [81, 14, -40], [89, 7, 15], [96, 16, -25],
  ];
  // x (%), resting y (px), turn, seconds to fall. Resting spots stay clear of the words.
  const FALL = [
    [44, 40, 30, 7], [50, 56, -20, 9], [55, 78, 50, 8], [47, 86, -45, 6], [60, 42, 15, 10], [76, 34, -30, 7],
    [84, 30, 60, 9], [92, 38, -15, 8], [12, 116, 40, 9], [27, 114, -50, 7], [42, 117, 20, 10], [57, 114, -25, 8],
  ];
</script>

{#snippet piece(y, turn, color)}
  {#if bits}
    <path d={bits.path} fill={color} transform="translate(0 {y}) rotate({turn / 2})" />
  {:else}
    <rect x="-4" y="-2" width="8" height="4" rx="1.5" fill={color} transform="translate(0 {y}) rotate({turn})" />
  {/if}
{/snippet}

<svg class="confetti" aria-hidden="true">
  {#if sprinkle}{#each TOP as [x, y, turn], i (i)}
    <svg x="{x}%" overflow="visible">
      {@render piece(y, turn, COLORS[i % COLORS.length])}
    </svg>
  {/each}{/if}
  {#if falling}
    {#each FALL as [x, y, turn, s], i (i)}
      <svg x="{x}%" overflow="visible">
        <g class="piece" class:rises={bits?.rises} style:--y="{y}px" style:animation-duration="{s}s" style:animation-delay="{-((i * 0.382) % 1) * s}s">
          {@render piece(y, turn, COLORS[(i + 2) % COLORS.length])}
        </g>
      </svg>
    {/each}
  {/if}
</svg>

<style>
  .confetti {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .piece {
    opacity: 0.85;
    animation: fall linear infinite;
  }
  .rises {
    animation-direction: reverse;
  }
  @keyframes fall {
    from {
      transform: translateY(calc(-8px - var(--y)));
    }
    to {
      transform: translateY(calc(140px - var(--y)));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .piece {
      animation: none;
    }
  }
</style>
