<script>
  // The Tick-o wordmark: "sorted" with the o drawn as a checked circle.
  // Colors come from the theme tokens, so it switches with light/dark mode.
  // On Christmas the o is an ornament, on New Year's it sparkles, and other holidays
  // turn it into a heart, a clover, an egg, a pumpkin or an acorn.
  import { theme } from '../lib/theme.svelte.js';

  let { size = 52 } = $props();
  const key = $derived(theme.holiday?.key);
</script>

<span class="logo" role="img" aria-label="Sorted" style:font-size="{size}px">
  <span aria-hidden="true">s</span><svg viewBox="0 0 100 100" aria-hidden="true">
    {#if key === 'valentines'}
      <path d="M50 92C-14 48 10 -4 50 22C90 -4 114 48 50 92Z" class="circle" />
    {:else if key === 'easter'}
      <path d="M50 0C76 0 91 34 91 56A41 41 0 0 1 9 56C9 34 24 0 50 0Z" class="circle" />
    {:else}
      <circle cx="50" cy="50" r="43" class="circle" />
    {/if}
    <path d="M31 51l13 13 26-28" class="check" />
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
  .check {
    fill: none;
    stroke: var(--logo-check);
    stroke-width: 12;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
