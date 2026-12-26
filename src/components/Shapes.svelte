<script>
  // A small cluster of login-style pastel shapes: a back shape, a dot, and the tab's own
  // pastel in front. Used in the header corner and in empty states. Decoration only.
  // On Christmas they turn into gifts and an ornament, on New Year's into party things,
  // and other holidays and the unlocked color themes
  // have their own drawings.
  import HolidayArt from './HolidayArt.svelte';
  import HolidayGifts from './HolidayGifts.svelte';
  import HolidayParty from './HolidayParty.svelte';
  import ThemeArt from './ThemeArt.svelte';
  import { shapesFor } from '../lib/shapes.js';
  import { theme } from '../lib/theme.svelte.js';

  let { tab } = $props();
  const c = $derived(shapesFor(tab));
</script>

<span class="shapes" aria-hidden="true">
  {#if theme.holiday?.key === 'christmas'}
    <HolidayGifts />
  {:else if theme.holiday?.key === 'newyear'}
    <HolidayParty />
  {:else if theme.holiday?.key === 'newyear-eve'}
    <HolidayParty eve />
  {:else if theme.holiday}
    <HolidayArt name={theme.holiday.key} />
  {:else if theme.drawn}
    <ThemeArt name={theme.drawn} />
  {:else}
    <span class="back" style:background={c[1]}></span>
    <span class="dot" style:background={c[2]}></span>
    <span class="front" style:background={c[0]}></span>
  {/if}
</span>

<style>
  .shapes {
    position: relative;
    display: block;
    width: 120px;
    height: 96px;
    pointer-events: none;
  }
  .shapes span {
    position: absolute;
    border-radius: 18px;
  }
  .back {
    left: 0;
    top: 8px;
    width: 76px;
    height: 48px;
    transform: rotate(-10deg);
  }
  .dot {
    left: 80px;
    top: 0;
    width: 38px;
    height: 38px;
    border-radius: 50% !important;
  }
  .front {
    left: 34px;
    top: 38px;
    width: 80px;
    height: 52px;
    transform: rotate(8deg);
  }
</style>
