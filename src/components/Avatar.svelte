<script>
  // Someone's avatar: their initial, wearing the item they picked (milestone 8, lib/looks.js).
  // The parent sizes and colors the box; the item is drawn around it on a 64 x 64 grid, and may
  // stick out a little at the top and sides.
  let { initial, item = 'none' } = $props();
  const STAR = 'M0 -11L3.2 -4.2L10.5 -3.4L5 1.6L6.5 8.9L0 5.2L-6.5 8.9L-5 1.6L-10.5 -3.4L-3.2 -4.2Z';
</script>

<span class="face" class:low={item !== 'none'} aria-hidden="true">
  <span class="initial">{initial}</span>
  {#if item !== 'none'}
    <svg viewBox="0 0 64 64">
      {#if item === 'headband'}
        <path d="M60 15L71 9L68 17L72 24L60 21Z" fill="#a3202f" />
        <path d="M-1 10Q32 3 65 10V22Q32 15 -1 22Z" fill="#d63a50" />
        <circle cx="32" cy="12.5" r="5" fill="#fff" />
        <path d="M29.6 12.6l1.8 1.8 3.2 -3.6" fill="none" stroke="#d63a50" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      {:else if item === 'headphones'}
        <path d="M1 34V24Q1 -7 32 -7Q63 -7 63 24V34" fill="none" stroke="#5d5d78" stroke-width="6" />
        <rect x="-7" y="24" width="14" height="25" rx="6" fill="#7c5cf0" stroke="#3a3a4c" stroke-width="2.5" />
        <rect x="57" y="24" width="14" height="25" rx="6" fill="#7c5cf0" stroke="#3a3a4c" stroke-width="2.5" />
      {:else if item === 'wizard'}
        <g transform="translate(0 4)">
        <path d="M12 12Q24 -8 27 -20Q36 -25 44 -17Q37 -16 39 -9Q43 3 52 12Z" fill="#5a3fc0" />
        <ellipse cx="32" cy="12" rx="36" ry="7" fill="#45309c" />
        <path d="M14 8.5Q32 14 50 8.5L48.5 5Q32 10 16.5 5Z" fill="#ffd36b" />
        <path d={STAR} transform="translate(33 -5) scale(.5)" fill="#ffd36b" />
        </g>
      {:else if item === 'shades'}
        <path d="M2 9L16 10M48 10L62 9M27 10Q32 6 37 10" fill="none" stroke="#1c1b29" stroke-width="3.5" stroke-linecap="round" />
        <path d={STAR} transform="translate(18 10) scale(1.25)" fill="#1c1b29" stroke="#ff7fb0" stroke-width="2.6" stroke-linejoin="round" />
        <path d={STAR} transform="translate(46 10) scale(1.25)" fill="#1c1b29" stroke="#ff7fb0" stroke-width="2.6" stroke-linejoin="round" />
      {:else if item === 'crown'}
        <path d="M10 11L6 -12L20 -2L32 -17L44 -2L58 -12L54 11Z" fill="#ffc93d" stroke="#c98a12" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="32" cy="3" r="3.6" fill="#d63a50" /><circle cx="18.5" cy="4.5" r="2.6" fill="#2563eb" /><circle cx="45.5" cy="4.5" r="2.6" fill="#2563eb" />
      {/if}
    </svg>
  {/if}
</span>

<style>
  .face {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .low .initial {
    transform: translateY(20%); /* under the hat */
  }
  .initial {
    display: block;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
</style>
