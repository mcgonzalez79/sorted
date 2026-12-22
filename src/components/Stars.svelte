<script>
  // Night sky for the New Year's Eve progress card: a few stars along the top edge, and
  // more that twinkle once everything is done. The card needs position: relative.
  let { twinkling = false } = $props();

  // x (%), y (px), size
  const TOP = [
    [4, 15, 4], [13, 8, 2.5], [22, 18, 3], [33, 8, 4], [43, 17, 2.5], [54, 9, 3], [64, 18, 4], [74, 8, 2.5], [85, 15, 3], [95, 8, 4],
  ];
  // Kept clear of the words and the progress bar.
  const MORE = [[37, 42, 4], [47, 54, 2.5], [57, 74, 4], [8, 112, 3], [26, 114, 2.5], [42, 112, 4], [56, 113, 3]];
  const stars = $derived(twinkling ? [...TOP, ...MORE] : TOP);
  const shape = (r) => `M0 ${-r}Q${r * 0.2} ${-r * 0.2} ${r} 0Q${r * 0.2} ${r * 0.2} 0 ${r}Q${-r * 0.2} ${r * 0.2} ${-r} 0Q${-r * 0.2} ${-r * 0.2} 0 ${-r}Z`;
</script>

<svg class="stars" class:twinkling aria-hidden="true">
  {#each stars as [x, y, r], i (i)}
    <svg x="{x}%" {y} overflow="visible">
      <path d={shape(r * 1.6)} fill={i % 3 ? '#ffd36b' : '#fff'} style:animation-delay="{-((i * 0.382) % 1) * 3}s" />
    </svg>
  {/each}
</svg>

<style>
  .stars {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .twinkling path {
    animation: twinkle 3s ease-in-out infinite;
  }
  @keyframes twinkle {
    50% {
      opacity: 0.25;
      transform: scale(0.6);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .twinkling path {
      animation: none;
    }
  }
</style>
