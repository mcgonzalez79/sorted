<script>
  // Header shapes for the holidays through the year, drawn on the same 120 x 96 box as
  // Shapes.svelte: one thing on the left, a small one top right, and one in front. The
  // profile button covers the middle, so faces and details sit low or to the sides.
  let { name } = $props();

  const HEART = 'M0 14C-23 -1 -15 -17 0 -7C15 -17 23 -1 0 14Z';
  const RAYS = Array.from({ length: 10 }, (_, i) => i * 36);
  const PETALS = Array.from({ length: 5 }, (_, i) => i * 72);
  // A papel picado flag: flat top on the string, zigzag bottom. x, y = top left.
  function picado(x, y, w, h, teeth = 5) {
    const t = w / teeth;
    let d = `M${x} ${y}H${x + w}V${y + h - 6}`;
    for (let i = teeth; i > 0; i--) d += `L${x + (i - 0.5) * t} ${y + h}L${x + (i - 1) * t} ${y + h - 6}`;
    return d + 'Z';
  }
</script>

<svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
  {#if name === 'valentines'}
    <path d={HEART} transform="translate(17 36) rotate(-16) scale(1.45)" fill="#e2366b" />
    <path d={HEART} transform="translate(103 22) rotate(14) scale(0.95)" fill="#ff8fb1" />
    <g transform="rotate(8 74 64)">
      <rect x="34" y="40" width="80" height="50" rx="10" fill="#ffd0dc" />
      <path d="M38 45L74 70L110 45" fill="none" stroke="#f08aa8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d={HEART} transform="translate(74 72) scale(0.75)" fill="#d42a5c" />
    </g>
  {:else if name === 'stpatricks'}
    <g transform="translate(17 34) rotate(-14)" fill="#35a457">
      <path d="M-2 4h4l4 24h-6z" />
      <circle cy="-10" r="11" /><circle cx="-11" cy="5" r="11" /><circle cx="11" cy="5" r="11" />
    </g>
    <circle cx="103" cy="22" r="16" fill="#ffd36b" />
    <circle cx="103" cy="22" r="10.5" fill="none" stroke="#d9a62e" stroke-width="3" />
    <g transform="rotate(8 74 64)">
      <path d="M50 38H98L102 82H46Z" fill="#1f7a3d" />
      <path d="M47.3 66H100.6L102 80H46Z" fill="#12301d" />
      <rect x="65" y="64" width="18" height="17" rx="3" fill="none" stroke="#ffd36b" stroke-width="4" />
      <rect x="34" y="80" width="80" height="11" rx="5.5" fill="#2b9350" />
    </g>
  {:else if name === 'cinco'}
    <g transform="translate(17 34) rotate(-12)">
      <path d="M-24 -20H24" stroke="#8a6a4a" stroke-width="2.5" />
      <path d={picado(-20, -20, 40, 40)} fill="#ff6f9c" />
      <circle cx="-8" cy="-6" r="3.5" fill="var(--bg)" /><circle cx="8" cy="-6" r="3.5" fill="var(--bg)" />
      <path d="M0 2l5 6l-5 6l-5 -6z" fill="var(--bg)" />
    </g>
    <g transform="translate(103 22)">
      {#each PETALS as a (a)}<circle cy="-10" r="7.5" transform="rotate({a})" fill="#ffb366" />{/each}
      <circle r="6" fill="#ff5a7a" />
    </g>
    <g transform="rotate(8 74 64)">
      <path d="M30 40H118" stroke="#8a6a4a" stroke-width="3" />
      <path d={picado(36, 40, 76, 50)} fill="#22a7ad" />
      <path d="M52 76l5 -7l5 7l-5 7zM86 76l5 -7l5 7l-5 7z" fill="var(--bg)" />
      <circle cx="74" cy="78" r="4.5" fill="var(--bg)" />
    </g>
  {:else if name === 'july4'}
    <g transform="translate(17 36) rotate(-18)">
      <path d="M0 14V32" stroke="#b98a5a" stroke-width="4" stroke-linecap="round" />
      <rect x="-10" y="-12" width="20" height="30" rx="3" fill="#fff" />
      <path d="M-10 -5h20v7h-20zM-10 9h20v7h-20z" fill="#d6303f" />
      <path d="M0 -30L13 -11H-13Z" fill="#2c56b8" stroke="#2c56b8" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g transform="translate(100 22)" stroke-linecap="round" stroke-width="4">
      {#each RAYS as a, i (a)}
        <path d="M0 -8V{i % 2 ? -14 : -19}" transform="rotate({a})" stroke={i % 2 ? '#5b8def' : '#ef5361'} />
      {/each}
    </g>
    <g transform="rotate(8 74 64)">
      <clipPath id="flag"><rect x="34" y="40" width="80" height="50" rx="8" /></clipPath>
      <g clip-path="url(#flag)">
        <rect x="34" y="40" width="80" height="50" fill="#fff" />
        <path d="M34 43.6h80M34 57.9h80M34 72.2h80M34 86.4h80" stroke="#d6303f" stroke-width="7.15" />
        <rect x="34" y="40" width="38" height="28.6" fill="#2c56b8" />
        <path d="M41 63.5h.01M50 63.5h.01M59 63.5h.01M68 63.5h.01M41 54h.01M50 54h.01M59 54h.01" stroke="#fff" stroke-width="4" stroke-linecap="round" />
      </g>
    </g>
  {:else if name === 'halloween'}
    <g transform="translate(15 34) rotate(-10)">
      <path d="M-17 26V-6A17 17 0 0 1 17 -6V26L11.3 20L5.7 26L0 20L-5.7 26L-11.3 20Z" fill="#fff" stroke="#c9b3ea" stroke-width="2.5" stroke-linejoin="round" />
      <ellipse cx="-9" cy="-5" rx="3" ry="4.5" fill="#24143a" /><ellipse cx="3" cy="-5" rx="3" ry="4.5" fill="#24143a" />
      <ellipse cx="-3" cy="6" rx="3" ry="4" fill="#24143a" />
    </g>
    <path d="M104 3A18 18 0 1 0 119 30A15 15 0 0 1 104 3Z" fill="#ffc93d" />
    <g transform="rotate(8 74 64)">
      <path d="M70 48Q70 38 78 36" fill="none" stroke="#4d7a35" stroke-width="7" stroke-linecap="round" />
      <ellipse cx="53" cy="68" rx="19" ry="22" fill="#e8681a" /><ellipse cx="95" cy="68" rx="19" ry="22" fill="#e8681a" />
      <ellipse cx="74" cy="68" rx="23" ry="23.5" fill="#ff8a2b" />
      <path d="M53 70L59 60L66 70ZM82 70L89 60L95 70Z" fill="#3a1a08" />
      <path d="M52 75Q74 81 96 75Q91 88 74 88Q57 88 52 75Z" fill="#3a1a08" />
      <path d="M64 77.5h7v5h-7zM79 84h6v-4h-6z" fill="#ff8a2b" />
    </g>
  {:else if name === 'thanksgiving'}
    <g transform="translate(17 34) rotate(-22)">
      <path d="M0 -28L6 -18L13 -21L12 -10L22 -8L16 1L20 8L8 9L2 16V28H-2V16L-8 9L-20 8L-16 1L-22 -8L-12 -10L-13 -21L-6 -18Z" fill="#d9532c" stroke="#d9532c" stroke-width="3" stroke-linejoin="round" />
      <path d="M0 -16V14M0 2L-10 -4M0 2L10 -4" stroke="#ffb27a" stroke-width="2.5" stroke-linecap="round" fill="none" />
    </g>
    <g transform="translate(103 22) rotate(14)">
      <path d="M0 -14V-19" stroke="#7a4a24" stroke-width="4" stroke-linecap="round" />
      <path d="M-11 -4H11Q11 10 0 17Q-11 10 -11 -4Z" fill="#d79a4e" />
      <path d="M-14 -3Q-14 -15 0 -15Q14 -15 14 -3Z" fill="#7a4a24" />
    </g>
    <g transform="rotate(8 74 64)">
      <path d="M40 68Q42 44 74 44Q106 44 108 68Z" fill="#e08a35" />
      <path d="M62 57l-3 7M74 54v8M86 57l3 7" stroke="#a8561b" stroke-width="4" stroke-linecap="round" />
      <path d="M40 72H108L101 87Q99 91 95 91H53Q49 91 47 87Z" fill="#8a2432" />
      <path d="M38 70h72" stroke="#f3c98b" stroke-width="11" stroke-linecap="round" stroke-dasharray="0.1 12" />
    </g>
  {/if}
</svg>

<style>
  svg {
    display: block;
    overflow: visible;
  }
</style>
