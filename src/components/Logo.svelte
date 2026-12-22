<script>
  // The Tick-o wordmark: "sorted" with the o drawn as a checked circle.
  // Colors come from the theme tokens, so it switches with light/dark mode.
  // On Christmas the o is an ornament, on New Year's it sparkles.
  import { theme } from '../lib/theme.svelte.js';

  let { size = 52 } = $props();
</script>

<span class="logo" role="img" aria-label="Sorted" style:font-size="{size}px">
  <span aria-hidden="true">s</span><svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="43" class="circle" />
    <path d="M31 51l13 13 26-28" class="check" />
    {#if theme.holiday?.key === 'christmas'}<rect x="37" y="-16" width="26" height="20" rx="5" fill="#d9a62e" />{/if}
    {#if theme.holiday?.key === 'newyear'}<path d="M50 -12V-30M20 -4L10 -20M80 -4L90 -20" class="sparks" />{/if}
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
