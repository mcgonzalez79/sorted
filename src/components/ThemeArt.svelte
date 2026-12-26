<script>
  // Header drawings for the color themes unlocked by level, on the same 120 x 96 box as
  // Shapes.svelte: one thing on the left, a small one top right, and one in front. The profile
  // button covers the middle, so details sit low or to the sides.
  let { name } = $props();
  const RAYS = Array.from({ length: 10 }, (_, i) => i * 36);
</script>

<svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
  {#if name === 'ocean'}
    <g transform="translate(17 36) rotate(-14)">
      <path d="M0 18L-19 -6Q-19 -20 -9 -17Q0 -26 9 -17Q19 -20 19 -6Z" fill="#ffb09c" stroke="#ffb09c" stroke-width="4" stroke-linejoin="round" />
      <path d="M0 16L-10 -13M0 16V-18M0 16L10 -13" stroke="#e8785f" stroke-width="3" stroke-linecap="round" />
    </g>
    <circle cx="101" cy="25" r="13" fill="#bdeefa" stroke="#4bb4d8" stroke-width="3" /><path d="M94 22q2 -5 7 -5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" />
    <circle cx="116" cy="7" r="5" fill="#bdeefa" stroke="#4bb4d8" stroke-width="2.5" />
    <g transform="translate(74 68) rotate(6)">
      <path d="M24 0L44 -14V14Z" fill="#ff8f3d" stroke="#ff8f3d" stroke-width="5" stroke-linejoin="round" />
      <ellipse rx="33" ry="22" fill="#ffa24d" />
      <path d="M-11 -20Q-4 0 -11 20Q-3 23 4 21.8Q10 0 4 -21.8Q-4 -23 -11 -20Z" fill="#fff" />
      <circle cx="-21" cy="4" r="4" fill="#0f2733" /><path d="M-29 12q4 3 8 0" stroke="#0f2733" stroke-width="2.5" stroke-linecap="round" fill="none" />
    </g>
  {:else if name === 'sunset'}
    <g transform="translate(18 38) rotate(-8)">
      <path d="M2 28Q-4 4 2 -10" stroke="#8a4b3a" stroke-width="6" fill="none" stroke-linecap="round" />
      <path d="M2 -12Q-14 -24 -22 -6Q-10 -14 2 -12Q18 -26 24 -8Q12 -16 2 -12Q-8 -4 -10 8Q-2 -4 2 -12Q12 -4 14 6Q8 -8 2 -12Z" fill="#3f9b6d" stroke="#3f9b6d" stroke-width="3" stroke-linejoin="round" />
    </g>
    <path d="M90 26a8 8 0 0 1 2 -15a10 10 0 0 1 18 -1a8 8 0 0 1 3 16z" fill="#e6bcf7" />
    <g transform="translate(74 86)">
      {#each RAYS.filter((a) => a <= 90 || a >= 270) as a (a)}<path d="M0 -38V-46" transform="rotate({a})" stroke="#ffb347" stroke-width="6" stroke-linecap="round" />{/each}
      <path d="M-31 0A31 31 0 0 1 31 0Z" fill="#ff7b54" /><path d="M-29 -9H29M-24 -19H24" stroke="#ffc86b" stroke-width="4" />
      <path d="M-42 4H42" stroke="#7a4fb0" stroke-width="8" stroke-linecap="round" />
    </g>
  {:else if name === 'forest'}
    <g transform="translate(18 38)">
      <rect x="-4" y="14" width="8" height="16" rx="2" fill="#7a4a24" />
      <path d="M0 -30L15 -8H8L19 8H10L22 20H-22L-10 8H-19L-8 -8H-15Z" fill="#2f8f57" stroke="#2f8f57" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g transform="translate(103 24)">
      <path d="M-5 0h10l2 13q-7 4 -14 0z" fill="#fff1dc" /><path d="M-17 2Q-15 -17 0 -17Q15 -17 17 2Q0 7 -17 2Z" fill="#e0523f" />
      <circle cx="-7" cy="-6" r="3" fill="#fff" /><circle cx="5" cy="-10" r="2.5" fill="#fff" /><circle cx="9" cy="-2" r="2.5" fill="#fff" />
    </g>
    <g transform="translate(74 68)">
      <path d="M-32 -20L-24 -2L-6 -8ZM32 -20L24 -2L6 -8Z" fill="#e8762c" stroke="#e8762c" stroke-width="5" stroke-linejoin="round" />
      <path d="M-33 -4Q0 -18 33 -4Q28 14 0 24Q-28 14 -33 -4Z" fill="#f28a3a" />
      <path d="M-33 -4Q-14 0 0 22Q14 0 33 -4Q28 14 0 24Q-28 14 -33 -4Z" fill="#fff3e2" />
      <circle cx="-13" cy="3" r="3.5" fill="#2b1b10" /><circle cx="13" cy="3" r="3.5" fill="#2b1b10" /><ellipse cy="20" rx="5" ry="4" fill="#2b1b10" />
    </g>
  {:else if name === 'bubblegum'}
    <g transform="translate(17 34) rotate(-14)">
      <path d="M0 14V34" stroke="#fff" stroke-width="5" stroke-linecap="round" /><path d="M0 14V34" stroke="#d9a3c4" stroke-width="2" stroke-linecap="round" />
      <circle r="17" fill="#ff7ac2" /><path d="M0 0q4 -7 9 -1t-6 12t-15 -7t9 -17" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" />
    </g>
    <path d="M103 34C86 22 91 8 103 15C115 8 120 22 103 34Z" fill="#a77bff" />
    <g transform="translate(74 66) rotate(8)">
      <path d="M-24 0L-44 -14Q-38 0 -44 14ZM24 0L44 -14Q38 0 44 14Z" fill="#7fd8ff" stroke="#7fd8ff" stroke-width="4" stroke-linejoin="round" />
      <rect x="-28" y="-19" width="56" height="38" rx="19" fill="#ff8fd0" /><path d="M-14 -18Q-6 0 -14 18M0 -19Q8 0 0 19M14 -18Q22 0 14 18" stroke="#fff" stroke-width="5" fill="none" />
    </g>
  {:else if name === 'galaxy'}
    <g transform="translate(18 36) rotate(-24)">
      <path d="M-9 14L-15 25L-5 20ZM9 14L15 25L5 20Z" fill="#ff7a9a" /><path d="M-5 20L0 34L5 20Z" fill="#ffc93d" />
      <path d="M0 -28Q15 -12 10 18H-10Q-15 -12 0 -28Z" fill="#fff" stroke="#8d7af0" stroke-width="3" /><circle cy="-5" r="5.5" fill="#5b8def" />
    </g>
    <path d="M104 4l4 10 11 1 -8 7 3 11 -10 -6 -10 6 3 -11 -8 -7 11 -1z" fill="#ffd23f" stroke="#ffd23f" stroke-width="2" stroke-linejoin="round" />
    <g transform="translate(74 66)">
      <circle r="24" fill="#8a63f0" /><path d="M-22 -9Q0 -2 22 -9M-23 7Q0 14 23 7" stroke="#b79cff" stroke-width="5" fill="none" />
      <path d="M-22 -8Q-46 8 -40 13Q-28 20 14 6Q48 -8 40 -14Q36 -17 22 -10" stroke="#ff9ed8" stroke-width="6" fill="none" stroke-linecap="round" />
    </g>
  {/if}
</svg>

<style>
  svg {
    display: block;
    overflow: visible;
  }
</style>
