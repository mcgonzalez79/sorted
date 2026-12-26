<script>
  // The Tick-o wordmark: "sorted" with the o drawn as a checked circle.
  // Colors come from the theme tokens, so it switches with light/dark mode.
  // On Christmas the o is an ornament, on New Year's it sparkles, and other holidays
  // turn it into a heart, a clover, a pumpkin or an acorn.
  import { theme } from '../lib/theme.svelte.js';

  let { size = 52 } = $props();
  // The unlocked color themes (theme.drawn) dress up the o as well.
  const key = $derived(theme.holiday?.key || theme.drawn);
</script>

<span class="logo" role="img" aria-label="Sorted" style:font-size="{size}px">
  <span aria-hidden="true">s</span><svg viewBox="0 0 100 100" aria-hidden="true">
    {#if key === 'valentines'}
      <path d="M50 92C-14 48 10 -4 50 22C90 -4 114 48 50 92Z" class="circle" />
    {:else if key === 'arcade'}
      <path d="M28 9H72V24H91V76H72V91H28V76H9V24H28Z" class="circle" />
    {:else}
      <circle cx="50" cy="50" r="43" class="circle" />
    {/if}
    <path d="M31 51l13 13 26-28" class="check" />
    {#if key === 'ocean'}<circle cx="92" cy="-2" r="10" class="bubble" /><circle cx="72" cy="-26" r="6" class="bubble" />{/if}
    {#if key === 'sunset'}<path d="M50 -10V-28M22 -3L13 -18M78 -3L87 -18M2 18L-10 10M98 18L110 10" class="sparks" />{/if}
    {#if key === 'forest'}<path d="M50 4Q48 -14 56 -24" fill="none" stroke="#7a4a24" stroke-width="10" stroke-linecap="round" /><path d="M56 -10Q66 -36 96 -30Q88 -4 56 -10Z" fill="#4fa564" />{/if}
    {#if key === 'dino'}<path d="M14 8L22 -22L38 -4L50 -30L62 -4L78 -22L86 8Q50 -14 14 8Z" fill="#4f9d58" />{/if}
    {#if key === 'speedway'}<circle cx="50" cy="50" r="43" fill="none" stroke="#e0303a" stroke-width="10" stroke-dasharray="22.5 22.5" />{/if}
    {#if key === 'soccer'}<path d="M34 5L50 20L66 5ZM94 38L80 47L88 66ZM6 38L20 47L12 66ZM27 88L34 74L50 93ZM73 88L66 74L50 93Z" fill="var(--logo-ink)" />{/if}
    {#if key === 'gameday'}<path d="M18 20Q34 50 18 80M82 20Q66 50 82 80" fill="none" stroke="var(--logo-check)" stroke-width="6" opacity=".45" />{/if}
    {#if key === 'bubblegum'}<path d="M50 -6L22 -26V12ZM50 -6L78 -26V12Z" fill="#c4218a" stroke="#c4218a" stroke-width="8" stroke-linejoin="round" />{/if}
    {#if key === 'galaxy'}<path d="M8 66Q-22 88 -8 94Q16 98 62 66Q112 28 104 14Q96 4 78 16" fill="none" stroke="#ff9ed8" stroke-width="10" stroke-linecap="round" />{/if}
    {#if key === 'christmas'}<rect x="37" y="-16" width="26" height="20" rx="5" fill="#d9a62e" />{/if}
    {#if key === 'newyear' || key === 'july4'}<path d="M50 -12V-30M20 -4L10 -20M80 -4L90 -20" class="sparks" />{/if}
    {#if key === 'stpatricks'}<path d="M50 4C50 -26 14 -26 22 -4M50 4C50 -26 86 -26 78 -4" fill="var(--logo-circle)" />{/if}
    {#if key === 'halloween'}<path d="M50 6Q48 -14 64 -20" fill="none" stroke="#4d8a3a" stroke-width="13" stroke-linecap="round" />{/if}
    {#if key === 'thanksgiving'}<path d="M50 0V-20" stroke="#7a4a24" stroke-width="12" stroke-linecap="round" /><path d="M0 34Q4 -6 50 -6Q96 -6 100 34Z" fill="#7a4a24" />{/if}
  </svg><span aria-hidden="true">rted</span>
</span>

<style>
  .logo {
    font-family: var(--font-logo);
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1;
    color: var(--logo-ink);
    white-space: nowrap;
    display: inline-block;
  }
  svg {
    width: 0.56em;
    height: 0.56em;
    vertical-align: -0.03em;
    margin: 0 0.03em;
    overflow: visible;
  }
  .circle {
    fill: var(--logo-circle);
    stroke: var(--logo-ring, var(--logo-ink));
    stroke-width: 10;
  }
  :global([data-theme='dark']) .circle {
    stroke: var(--logo-circle);
  }
  .sparks {
    fill: none;
    stroke: var(--logo-circle);
    stroke-width: 10;
    stroke-linecap: round;
  }
  .bubble {
    fill: none;
    stroke: var(--link);
    stroke-width: 6;
  }
  .check {
    fill: none;
    stroke: var(--logo-check);
    stroke-width: 12;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
