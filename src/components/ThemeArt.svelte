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
  {:else if name === 'arcade'}
    <g transform="translate(17 36) rotate(-10) scale(3.4) translate(-5.5 -4)" fill="#8a5cf6">
      <path d="M2 0h1v1h1v1h3v-1h1v-1h1v1h-1v1h1v1h1v1h1v3h-1v-2h-1v2h-1v1h-2v-1h2v-1h-5v1h2v1h-2v-1h-1v-2h-1v2h-1v-3h1v-1h1v-1h1v-1h-1zM3 3v1h1v-1zM7 3v1h1v-1z" fill-rule="evenodd" />
    </g>
    <circle cx="103" cy="21" r="15" fill="#ffc93d" stroke="#d9951a" stroke-width="3" /><path d="M103 14v14" stroke="#d9951a" stroke-width="5" stroke-linecap="round" />
    <g transform="translate(74 67) rotate(6)">
      <path d="M-22 -19H22Q34 -19 38 4Q42 24 31 24Q24 24 16 12H-16Q-24 24 -31 24Q-42 24 -38 4Q-34 -19 -22 -19Z" fill="#2b3044" stroke="#59607e" stroke-width="2.5" />
      <path d="M-20 -10v14M-27 -3h14" stroke="#fff" stroke-width="5.5" stroke-linecap="round" />
      <circle cx="21" cy="-10" r="4" fill="#ff5d6c" /><circle cx="28" cy="-3" r="4" fill="#b8e62e" /><circle cx="14" cy="-3" r="4" fill="#4cc3ff" /><circle cx="21" cy="4" r="4" fill="#ffc93d" />
    </g>
  {:else if name === 'dino'}
    <g transform="translate(18 38)">
      <path d="M-20 24L-7 -10H7L20 24Z" fill="#8a5a3c" stroke="#8a5a3c" stroke-width="4" stroke-linejoin="round" /><path d="M-8 -10H8L10 -3L5 4L1 -2L-4 6L-10 -3Z" fill="#ff6b35" stroke="#ff6b35" stroke-width="3" stroke-linejoin="round" />
      <circle cx="-3" cy="-20" r="5" fill="#c9bda8" /><circle cx="5" cy="-26" r="6" fill="#ddd3c2" />
    </g>
    <g transform="translate(103 22) rotate(16)">
      <path d="M0 -17Q13 -7 13 5A13 13 0 0 1 -13 5Q-13 -7 0 -17Z" fill="#fff4dc" stroke="#d9b98a" stroke-width="2.5" /><circle cx="-5" cy="3" r="3" fill="#6bb36a" /><circle cx="4" cy="-5" r="2.5" fill="#6bb36a" /><circle cx="5" cy="9" r="2.5" fill="#6bb36a" />
    </g>
    <g transform="translate(74 66)">
      <path d="M26 -20l10 -5 -2 11 9 1 -6 9 7 6 -9 6z" fill="#e8893a" stroke="#e8893a" stroke-width="3" stroke-linejoin="round" />
      <path d="M-36 4Q-36 -10 -20 -10Q-12 -24 8 -24Q34 -22 34 4V26H2Q0 20 4 16H-24Q-36 16 -36 4Z" fill="#4f9d58" />
      <path d="M-34 8H2l-4 7H-24Q-32 15 -34 8Z" fill="#2f6b3c" /><path d="M-30 7l3.5 6 3.5 -6 3.5 6 3.5 -6 3.5 6 3.5 -6 3.5 6 3.5 -6z" fill="#fff" />
      <circle cx="4" cy="-8" r="6.5" fill="#fff" /><circle cx="2" cy="-7" r="3.2" fill="#211c14" /><path d="M-4 -17L11 -13" stroke="#2f6b3c" stroke-width="4" stroke-linecap="round" /><circle cx="-28" cy="-3" r="2" fill="#2f6b3c" />
    </g>
  {:else if name === 'speedway'}
    <g transform="translate(17 38) rotate(-8)">
      <path d="M-4 -24H4L14 20H-14Z" fill="#ff7a2f" stroke="#ff7a2f" stroke-width="3" stroke-linejoin="round" /><path d="M-7 -7H7L9.5 3H-9.500Z" fill="#fff" /><rect x="-20" y="19" width="40" height="8" rx="3" fill="#d95b16" />
    </g>
    <g transform="translate(90 8) rotate(10)">
      <path d="M0 -4V36" stroke="#8a8f9c" stroke-width="4" stroke-linecap="round" /><path d="M2 -3h26v18h-26z" fill="#fff" stroke="#23252c" stroke-width="2" /><path d="M2 -3h6.500v6h-6.500zM15 -3h6.500v6h-6.500zM8.5 3h6.500v6h-6.500zM21.5 3h6.500v6h-6.500zM2 9h6.500v6h-6.500zM15 9h6.500v6h-6.500z" fill="#23252c" />
    </g>
    <g transform="translate(74 70) rotate(-4)">
      <path d="M-42 8Q-42 -4 -28 -6L-16 -20Q-13 -23 -8 -23H10Q15 -23 19 -19L30 -6Q42 -4 42 8V12H-42Z" fill="#e0303a" /><path d="M-19 -7L-11 -16H-2V-7ZM4 -16H11L20 -7H4Z" fill="#cfeaff" />
      <path d="M-42 4H42" stroke="#fff" stroke-width="4" /><circle cx="-23" cy="12" r="11" fill="#23252c" /><circle cx="-23" cy="12" r="5" fill="#cfd3dc" /><circle cx="23" cy="12" r="11" fill="#23252c" /><circle cx="23" cy="12" r="5" fill="#cfd3dc" />
    </g>
  {:else if name === 'soccer'}
    <g transform="translate(18 38) rotate(-10)">
      <path d="M-8 -18L-22 -11L-18 1L-12 -1V20H12V-1L18 1L22 -11L8 -18Q0 -11 -8 -18Z" fill="#e0303a" stroke="#e0303a" stroke-width="2" stroke-linejoin="round" /><path d="M-8 -18Q0 -11 8 -18" stroke="#fff" stroke-width="3" fill="none" />
      <path d="M-6 -3L-3 -5V11M3 -5H7V11H3Z" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    </g>
    <rect x="98" y="7" width="15" height="22" rx="3" fill="#e0303a" transform="rotate(16 105 18)" /><rect x="90" y="8" width="15" height="22" rx="3" fill="#ffd23f" transform="rotate(-8 97 19)" />
    <g transform="translate(74 66) rotate(12)">
      <circle r="27" fill="#fff" stroke="#16202b" stroke-width="2.5" /><path d="M0 -11L10.5 -3.4L6.5 9H-6.5L-10.5 -3.4Z" fill="#16202b" />
      <path d="M0 -11V-20M10.5 -3.4L19 -6.2M6.5 9L12 16.2M-6.5 9L-12 16.2M-10.5 -3.4L-19 -6.2" stroke="#16202b" stroke-width="2.5" />
      <path d="M-8 -25.5L0 -19L8 -25.5ZM21.5 -15.5L18.5 -6L26.5 -2ZM21.5 15.5L11.5 15.5L9 25ZM-9 25L-11.5 15.5L-21.5 15.5ZM-26.5 -2L-18.5 -6L-21.5 -15.5Z" fill="#16202b" stroke="#16202b" stroke-linejoin="round" />
    </g>
  {:else if name === 'gameday'}
    <g transform="translate(18 38)">
      <circle r="20" fill="#f58a33" /><path d="M-20 0H20M0 -20V20M-14 -14Q-2 0 -14 14M14 -14Q2 0 14 14" stroke="#5a2a0c" stroke-width="2.5" fill="none" />
    </g>
    <g transform="translate(103 22)">
      <path d="M-10 -15H10V-6A10 10 0 0 1 -10 -6Z" fill="#ffc93d" /><path d="M-10 -12H-16Q-16 -3 -9 -3M10 -12H16Q16 -3 9 -3" stroke="#ffc93d" stroke-width="3.5" fill="none" /><path d="M0 2V10M-7 13H7" stroke="#d9951a" stroke-width="5" stroke-linecap="round" />
    </g>
    <g transform="translate(74 67) rotate(-16)">
      <path d="M-40 0Q-22 -25 0 -25T40 0Q22 25 0 25T-40 0Z" fill="#9a4f2a" /><path d="M-26 -16Q-20 0 -26 16M26 -16Q20 0 26 16" stroke="#fff" stroke-width="5" fill="none" />
      <path d="M-13 8H13M-9 3V13M-3 3V13M3 3V13M9 3V13" stroke="#fff" stroke-width="3" stroke-linecap="round" />
    </g>
  {/if}
</svg>

<style>
  svg {
    display: block;
    overflow: visible;
  }
</style>
