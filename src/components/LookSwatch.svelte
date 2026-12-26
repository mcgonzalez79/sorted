<script>
  // A tiny picture of a color theme, in its own colors, with its header drawing
  // (or the usual shapes).
  // The data-* attributes make tokens.css apply here instead of to the whole page.
  import ThemeArt from './ThemeArt.svelte';
  import { theme } from '../lib/theme.svelte.js';
  let { look } = $props();
</script>

<span class="swatch" data-look={look.key} data-theme={theme.resolved} aria-hidden="true">
  {#if look.plain}
    <span class="a"></span><span class="b"></span><span class="c"></span><span class="d"></span>
  {:else}
    <span class="art"><ThemeArt name={look.key} /></span>
  {/if}
</span>

<style>
  .swatch {
    position: relative;
    display: block;
    width: 100%;
    height: 56px;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: var(--bg);
    overflow: hidden;
  }
  .swatch span {
    position: absolute;
    border-radius: 7px;
  }
  .art {
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) scale(0.52);
  }
  .a {
    left: 12%;
    top: 12px;
    width: 46%;
    height: 24px;
    background: var(--pink);
    transform: rotate(-8deg);
    z-index: 1;
  }
  .b {
    right: 12%;
    top: 8px;
    width: 19px;
    height: 19px;
    border-radius: 50% !important;
    background: var(--butter);
  }
  .c {
    right: 10%;
    bottom: 7px;
    width: 42%;
    height: 20px;
    background: var(--blue);
    transform: rotate(8deg);
  }
  .d {
    left: 14%;
    bottom: 5px;
    width: 26%;
    height: 14px;
    background: var(--mint);
    transform: rotate(5deg);
  }
</style>
