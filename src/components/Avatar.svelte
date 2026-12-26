<script>
  // Someone's avatar, as made in the avatar maker (lib/avatar.js): their letter or a character,
  // with a hat or glasses. The parent sizes the box, rounds it and colors it for a plain letter.
  // Everything is on a 64 x 64 grid. What's behind the head is cut off at the box's edge; the
  // head and hats may stick out a little.
  import { BACKS, HAIR_COLORS, SKINS, isDarkBack } from '../lib/avatar.js';

  let { initial, avatar } = $props();

  const letter = $derived(avatar.base === 'letter');
  const person = $derived(avatar.base === 'person');
  const back = $derived(BACKS[avatar.back] || (letter ? null : 'var(--butter)'));
  const skin = $derived(SKINS[avatar.skin]);
  const dye = $derived(HAIR_COLORS[avatar.dye]);
  // Tall hair doesn't fit under a hat that covers the head
  const covered = $derived(['cap', 'beanie', 'wizard', 'grad'].includes(avatar.hat));
  const hair = $derived(covered && ['spiky', 'bun', 'curly', 'afro', 'swoop'].includes(avatar.hair) ? (avatar.hair === 'afro' || avatar.hair === 'curly' ? 'bushy' : 'buzz') : avatar.hair);

  const FUR = { cat: '#8f8ba6', panda: '#33323d', fox: '#f28a3a', robot: '#7d89a8', alien: '#6a55c9', dragon: '#c8372d', bird: '#2a78c8' };
  const SHIRTS = ['#3d74e0', '#d6455b', '#2f9d6b', '#e58a2c', '#7a55d6'];
  const shirt = $derived(person ? SHIRTS[avatar.back % SHIRTS.length] : FUR[avatar.base]);
  const STAR = 'M0 -11L3.2 -4.2L10.5 -3.4L5 1.6L6.5 8.9L0 5.2L-6.5 8.9L-5 1.6L-10.5 -3.4L-3.2 -4.2Z';
  const CURLS = [[17, 29, 5.5], [19, 21, 7], [27, 15, 7.5], [37, 15, 7.5], [45, 21, 7], [47, 29, 5.5], [32, 20, 8]];
</script>

<span class="face" style:background={back} aria-hidden="true">
  {#if letter}
    <span class="initial" class:low={avatar.hat !== 'none' || avatar.eyes !== 'none'} style:color={avatar.back ? (isDarkBack(avatar) ? '#fff' : '#121218') : null}>{initial}</span>
  {:else}
    <span class="cut">
      <svg viewBox="0 0 64 64">
        {#if person}
          {#if hair === 'long'}<path d="M13.5 34Q11 13 32 13Q53 13 50.5 34V54Q44 60 32 60Q20 60 13.5 54Z" fill={dye} />{/if}
          {#if hair === 'afro'}<circle cx="32" cy="26" r="23" fill={dye} />{/if}
          {#if hair === 'bushy'}<circle cx="18" cy="32" r="9" fill={dye} /><circle cx="46" cy="32" r="9" fill={dye} />{/if}
          {#if hair === 'bun'}<circle cx="32" cy="10" r="8" fill={dye} />{/if}
          {#if hair === 'braids'}{#each [36, 43, 50, 57] as y (y)}<ellipse cx="14.5" cy={y} rx="4.8" ry="5" fill={dye} /><ellipse cx="49.5" cy={y} rx="4.8" ry="5" fill={dye} />{/each}{/if}
        {:else if avatar.base === 'dragon'}
          <path d="M32 58L4 36Q2 52 12 60ZM32 58L60 36Q62 52 52 60Z" fill="#8f1f1a" />
        {/if}
        <path d="M7 66Q9 52 32 51Q55 52 57 66Z" fill={shirt} />
        {#if person}<path d="M25 46H39V52Q32 59 25 52Z" fill={skin} /><path d="M25 48Q32 54 39 48V46H25Z" fill="#000" opacity=".13" />
        {:else if avatar.base === 'robot'}<path d="M27 48H37V54H27Z" fill="#4d5672" /><circle cx="32" cy="60" r="3" fill="#ff5d6c" />
        {:else if avatar.base === 'fox' || avatar.base === 'cat'}<path d="M24 53Q32 66 40 53Q32 50 24 53Z" fill="#fff" opacity=".85" />{/if}
      </svg>
    </span>
    <svg viewBox="0 0 64 64" class="over">
      {#if person}
        <circle cx="16.5" cy="36" r="3.5" fill={skin} /><circle cx="47.5" cy="36" r="3.5" fill={skin} />
        <ellipse cx="32" cy="34.5" rx="15.5" ry="16.5" fill={skin} />
        {#if hair === 'buzz' || hair === 'bushy'}<path d="M16.5 33Q15.5 17 32 17Q48.5 17 47.5 33Q45 25 32 24.500Q19 25 16.5 33Z" fill={dye} />
        {:else if hair === 'short'}<path d="M16 35Q12 13.5 32 13.500Q52 13.5 48 35Q46 28 41 25Q31 29 22 24.500Q18 28 16 35Z" fill={dye} />
        {:else if hair === 'swoop'}<path d="M16 34Q12 16 27 13Q38 8 50 13Q51 20 48 34Q46 26 42 23.500Q28 30 18.5 23Q17 28 16 34Z" fill={dye} />
        {:else if hair === 'spiky'}<path d="M16 35L11.5 24L17 23L15 13L24 16L30 7L36 15L46 10L46 20L53 23L48 35Q45 26 39 25L34 29L28 24.500Q19 26 16 35Z" fill={dye} />
        {:else if hair === 'curly'}{#each CURLS as [x, y, r], i (i)}<circle cx={x} cy={y} {r} fill={dye} />{/each}
        {:else if hair === 'afro'}<path d="M16.5 33Q15 16 32 16Q49 16 47.5 33Q45 24 32 23.500Q19 24 16.5 33Z" fill={dye} />
        {:else if hair === 'long' || hair === 'bun' || hair === 'braids'}<path d="M16 37Q12 14 32 14Q52 14 48 37Q46 27 32 20Q18 27 16 37Z" fill={dye} />{/if}
        <path d="M22 30.500q3 -2 6 -.5M36 30q3 -1.5 6 .5" stroke={avatar.dye === 0 || avatar.hair === 'none' ? '#1f1a1c' : dye} stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85" />
        <circle cx="25" cy="36" r="2.3" fill="#1f1a1c" /><circle cx="39" cy="36" r="2.3" fill="#1f1a1c" />
        <path d="M27 43.500Q32 47.5 37 43.5" stroke="#1f1a1c" stroke-width="2" stroke-linecap="round" fill="none" />
      {:else if avatar.base === 'cat'}
        <path d="M14 32L13 12L27 20ZM50 32L51 12L37 20Z" fill="#8f8ba6" stroke="#8f8ba6" stroke-width="3" stroke-linejoin="round" /><path d="M17 24L16.5 17L22 20.500ZM47 24L47.5 17L42 20.500Z" fill="#ffb3c7" />
        <ellipse cx="32" cy="36" rx="20" ry="16.5" fill="#8f8ba6" /><path d="M32 20v6M26 21l1 4M38 21l-1 4" stroke="#66627e" stroke-width="2.5" stroke-linecap="round" /><ellipse cx="32" cy="43.5" rx="9" ry="6.5" fill="#fff" />
        <ellipse cx="25" cy="35" rx="3" ry="3.8" fill="#d6f36a" /><ellipse cx="39" cy="35" rx="3" ry="3.8" fill="#d6f36a" /><ellipse cx="25" cy="35" rx="1.2" ry="3.2" fill="#1c1b29" /><ellipse cx="39" cy="35" rx="1.2" ry="3.2" fill="#1c1b29" />
        <path d="M30 40.500h4l-2 2.500z" fill="#e0607e" stroke="#e0607e" stroke-linejoin="round" /><path d="M28.5 45q1.8 2 3.5 0q1.8 2 3.5 0M12 40l-7 -1.500M12 43.500l-7 1.500M52 40l7 -1.500M52 43.500l7 1.5" stroke="#1c1b29" stroke-width="1.4" stroke-linecap="round" fill="none" />
      {:else if avatar.base === 'panda'}
        <circle cx="16" cy="20" r="7" fill="#33323d" /><circle cx="48" cy="20" r="7" fill="#33323d" /><ellipse cx="32" cy="35" rx="20" ry="17.5" fill="#fff" stroke="#dcdae6" />
        <ellipse cx="24" cy="36" rx="5.5" ry="7" transform="rotate(25 24 36)" fill="#33323d" /><ellipse cx="40" cy="36" rx="5.5" ry="7" transform="rotate(-25 40 36)" fill="#33323d" />
        <circle cx="25" cy="35.5" r="2.3" fill="#fff" /><circle cx="39" cy="35.5" r="2.3" fill="#fff" /><ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#33323d" /><path d="M28 46q2 2 4 0q2 2 4 0" stroke="#33323d" stroke-width="1.6" stroke-linecap="round" fill="none" />
      {:else if avatar.base === 'fox'}
        <path d="M13 32L11 10L28 20ZM51 32L53 10L36 20Z" fill="#f28a3a" stroke="#f28a3a" stroke-width="3" stroke-linejoin="round" /><path d="M16 23L15 16L21 20ZM48 23L49 16L43 20Z" fill="#5a2a14" />
        <path d="M10 31Q14 18 32 18Q50 18 54 31Q50 45 32 53Q14 45 10 31Z" fill="#f28a3a" /><path d="M10 31Q22 33 32 50Q42 33 54 31Q50 45 32 53Q14 45 10 31Z" fill="#fff4e6" />
        <circle cx="25" cy="35" r="2.5" fill="#2b1b10" /><circle cx="39" cy="35" r="2.5" fill="#2b1b10" /><ellipse cx="32" cy="49.5" rx="3.6" ry="2.8" fill="#2b1b10" />
      {:else if avatar.base === 'robot'}
        <path d="M32 18V9" stroke="#4d5672" stroke-width="3" /><circle cx="32" cy="8" r="4" fill="#ff5d6c" /><rect x="8" y="29" width="7" height="13" rx="3" fill="#4d5672" /><rect x="49" y="29" width="7" height="13" rx="3" fill="#4d5672" />
        <rect x="13" y="17" width="38" height="34" rx="9" fill="#aeb9d2" /><rect x="17.5" y="25" width="29" height="21" rx="6" fill="#1d2238" />
        <rect x="22" y="32.5" width="6" height="7" rx="2" fill="#5ff0d0" /><rect x="36" y="32.5" width="6" height="7" rx="2" fill="#5ff0d0" /><path d="M28 42.500h8" stroke="#5ff0d0" stroke-width="2" stroke-linecap="round" />
      {:else if avatar.base === 'alien'}
        <path d="M23 20Q19 12 14 11M41 20Q45 12 50 11" stroke="#6fc24a" stroke-width="3" fill="none" stroke-linecap="round" /><circle cx="13" cy="10.5" r="3.8" fill="#ffd23f" /><circle cx="51" cy="10.5" r="3.8" fill="#ffd23f" />
        <path d="M32 16Q54 16 53 32Q51 45 32 53Q13 45 11 32Q10 16 32 16Z" fill="#8fdc62" />
        <ellipse cx="23.5" cy="35" rx="5.2" ry="7.5" transform="rotate(-24 23.5 35)" fill="#1b2430" /><ellipse cx="40.5" cy="35" rx="5.2" ry="7.5" transform="rotate(24 40.5 35)" fill="#1b2430" /><circle cx="22.5" cy="32" r="1.7" fill="#fff" /><circle cx="38.5" cy="32" r="1.7" fill="#fff" />
        <path d="M28.5 46q3.5 2.5 7 0" stroke="#3f7d26" stroke-width="2" stroke-linecap="round" fill="none" />
      {:else if avatar.base === 'bird'}
        <path d="M30 20Q22 12 25 5Q31 8 33 14Q36 7 42 7Q42 15 35 20Z" fill="#2a78c8" /><ellipse cx="32" cy="35" rx="19" ry="18" fill="#4aa3ee" /><path d="M32 29Q38 24 45 28Q50 36 45 45Q39 53 32 53Q25 53 19 45Q14 36 19 28Q26 24 32 29Z" fill="#eaf6ff" />
        <circle cx="25" cy="35" r="2.8" fill="#14263b" /><circle cx="39" cy="35" r="2.8" fill="#14263b" /><circle cx="26" cy="34" r=".9" fill="#fff" /><circle cx="40" cy="34" r=".9" fill="#fff" /><path d="M26 41Q32 35.5 38 41L32 48.5Z" fill="#ffb02e" stroke="#ffb02e" stroke-width="1.5" stroke-linejoin="round" /><path d="M26 41.5Q32 43.5 38 41.5" stroke="#c97a10" stroke-width="1.5" fill="none" />
      {:else if avatar.base === 'dragon'}
        <path d="M19 22Q10 18 11 6Q19 9 25 19ZM45 22Q54 18 53 6Q45 9 39 19Z" fill="#ffe0a3" /><path d="M12 34L4 28L8 40ZM52 34L60 28L56 40Z" fill="#a82a22" />
        <path d="M32 17Q52 17 51 33Q50 40 44 44Q42 53 32 53Q22 53 20 44Q14 40 13 33Q12 17 32 17Z" fill="#e2493c" /><path d="M32 12L36 21L32 28L28 21Z" fill="#ffb03a" /><path d="M20 44Q22 53 32 53Q42 53 44 44Q32 38 20 44Z" fill="#f7866b" />
        <ellipse cx="25" cy="34" rx="3.6" ry="4" fill="#ffe47c" /><ellipse cx="39" cy="34" rx="3.6" ry="4" fill="#ffe47c" /><ellipse cx="25" cy="34" rx="1.2" ry="3.2" fill="#1c1b29" /><ellipse cx="39" cy="34" rx="1.2" ry="3.2" fill="#1c1b29" /><path d="M19.5 28.500l8 2.500M44.5 28.500l-8 2.5" stroke="#8f1f1a" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="28.5" cy="44" r="1.3" fill="#8f1f1a" /><circle cx="35.5" cy="44" r="1.3" fill="#8f1f1a" /><path d="M25 48q7 3 14 0" stroke="#8f1f1a" stroke-width="1.8" stroke-linecap="round" fill="none" />
      {/if}
    </svg>
  {/if}

  {#if avatar.hat !== 'none' || avatar.eyes !== 'none'}
    <svg viewBox="0 0 64 64" class="over">
      {#if avatar.eyes !== 'none'}
        <!-- drawn for eyes at 25,36 and 39,36; on a letter they're pushed up like sunglasses -->
        <g transform={letter ? 'translate(32 11) scale(1.7) translate(-32 -36)' : null} stroke-linecap="round" stroke-linejoin="round">
          {#if avatar.eyes === 'round'}
            <path d="M18.5 35L14.5 33.500M45.5 35L49.5 33.500M30.5 35.500Q32 34 33.5 35.5" stroke="#1c1b29" stroke-width="2" fill="none" /><circle cx="24.5" cy="36" r="6" fill="#fff" fill-opacity=".35" stroke="#1c1b29" stroke-width="2" /><circle cx="39.5" cy="36" r="6" fill="#fff" fill-opacity=".35" stroke="#1c1b29" stroke-width="2" />
          {:else if avatar.eyes === 'shades'}
            <path d="M14.5 32H49.5" stroke="#121218" stroke-width="2.5" /><path d="M17.5 32H30.500V35Q30 41.5 24 41.500Q17.5 41.5 17.5 35ZM33.5 32H46.500V35Q46.5 41.5 40 41.500Q34 41.5 33.5 35Z" fill="#121218" stroke="#121218" /><path d="M20.5 34.500l3 -1M36.5 34.500l3 -1" stroke="#fff" stroke-width="1.8" opacity=".8" />
          {:else if avatar.eyes === 'visor'}
            <path d="M14 30.500H50L48 40Q47 42 44 42H36L32 39L28 42H20Q17 42 16 40Z" fill="#27d3e6" stroke="#23253a" stroke-width="2.4" /><path d="M19 33.500H36" stroke="#fff" stroke-width="2" opacity=".85" /><path d="M41 33.500H45" stroke="#ff5fb4" stroke-width="2.5" />
          {:else}
            <path d="M14.5 34H49.5" stroke="#1c1b29" stroke-width="2" /><path d={STAR} transform="translate(24.5 36) scale(.8)" fill="#1c1b29" stroke="#ff7fb0" stroke-width="2.6" /><path d={STAR} transform="translate(39.5 36) scale(.8)" fill="#1c1b29" stroke="#ff7fb0" stroke-width="2.6" />
          {/if}
        </g>
      {/if}
      <!-- hats are drawn to sit on the box, for a letter; on a character they're brought down to the head -->
      <g transform={letter ? null : avatar.hat === 'phones' ? 'translate(32 36) scale(.64) translate(-32 -36)' : `translate(32 ${avatar.hat === 'band' ? 26 : 23}) scale(${avatar.hat === 'band' ? 0.62 : 0.66}) translate(-32 -12)`}>
        {#if avatar.hat === 'cap'}
          <path d="M5 14Q4 -14 32 -14Q60 -14 59 14Z" fill="#2f6df0" /><path d="M32 -14V8M32 -14Q16 -8 15 12M32 -14Q48 -8 49 12" stroke="#1d4fc0" stroke-width="2" fill="none" /><circle cx="32" cy="-14" r="3" fill="#1d4fc0" /><path d="M8 13Q34 1 62 9Q76 14 72 19Q52 13 8 18Z" fill="#1d4fc0" stroke="#1d4fc0" stroke-width="3" stroke-linejoin="round" />
        {:else if avatar.hat === 'beanie'}
          <path d="M5 10Q4 -18 32 -18Q60 -18 59 10Z" fill="#e5633a" /><path d="M20 -14Q15 -4 16 6M32 -17V6M44 -14Q49 -4 48 6" stroke="#c44a24" stroke-width="2.5" fill="none" /><rect x="0" y="4" width="64" height="14" rx="6" fill="#c44a24" /><path d="M10 7v8M20 7v8M30 7v8M40 7v8M50 7v8" stroke="#e5633a" stroke-width="2.5" />
        {:else if avatar.hat === 'band'}
          <path d="M60 15L71 9L68 17L72 24L60 21Z" fill="#a3202f" /><path d="M-1 10Q32 3 65 10V22Q32 15 -1 22Z" fill="#d63a50" /><circle cx="32" cy="12.5" r="5" fill="#fff" /><path d="M29.6 12.600l1.8 1.8 3.2 -3.6" fill="none" stroke="#d63a50" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        {:else if avatar.hat === 'phones'}
          <path d="M1 34V24Q1 -7 32 -7Q63 -7 63 24V34" fill="none" stroke="#8d8dad" stroke-width="6" /><rect x="-7" y="24" width="14" height="25" rx="6" fill="#7c5cf0" stroke="#3a3a4c" stroke-width="2.5" /><rect x="57" y="24" width="14" height="25" rx="6" fill="#7c5cf0" stroke="#3a3a4c" stroke-width="2.5" />
        {:else if avatar.hat === 'wizard'}
          <g transform="translate(0 4)"><path d="M12 12Q24 -8 27 -20Q36 -25 44 -17Q37 -16 39 -9Q43 3 52 12Z" fill="#5a3fc0" /><ellipse cx="32" cy="12" rx="36" ry="7" fill="#45309c" /><path d="M14 8.500Q32 14 50 8.500L48.5 5Q32 10 16.5 5Z" fill="#ffd36b" /><path d={STAR} transform="translate(33 -5) scale(.5)" fill="#ffd36b" /></g>
        {:else if avatar.hat === 'grad'}
          <path d="M9 0H55V15Q32 24 9 15Z" fill="#1f2440" /><path d="M32 -18L72 -4L32 10L-8 -4Z" fill="#343b66" stroke="#1f2440" stroke-width="2" stroke-linejoin="round" /><path d="M32 -4L62 1V14" stroke="#ffc93d" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" /><path d="M58.5 13H65.5L67 24H57Z" fill="#ffc93d" />
        {:else if avatar.hat === 'halo'}
          <ellipse cx="32" cy="-9" rx="25" ry="7.5" fill="none" stroke="#e8a81c" stroke-width="7" /><ellipse cx="32" cy="-9.5" rx="25" ry="7.5" fill="none" stroke="#ffe27a" stroke-width="4" />
        {:else if avatar.hat === 'flame'}
          <path d="M6 14Q-4 -2 6 -12Q9 -5 14 -4Q12 -20 25 -27Q24 -16 32 -12Q36 -18 34 -24Q48 -17 48 -4Q54 -6 54 -14Q68 0 58 14Q32 2 6 14Z" fill="#ff5a2a" stroke="#d63a14" stroke-width="2" stroke-linejoin="round" /><path d="M13 9Q10 0 14 -1Q19 2 21 1Q20 -9 25 -14Q27 -5 33 -3Q38 -6 39 -11Q44 -4 43 2Q49 2 52 -3Q54 4 51 9Q32 0 13 9Z" fill="#ffc93d" />
        {:else if avatar.hat === 'crown'}
          <path d="M10 11L6 -12L20 -2L32 -17L44 -2L58 -12L54 11Z" fill="#ffc93d" stroke="#c98a12" stroke-width="2.5" stroke-linejoin="round" /><circle cx="32" cy="3" r="3.6" fill="#d63a50" /><circle cx="18.5" cy="4.5" r="2.6" fill="#2563eb" /><circle cx="45.5" cy="4.5" r="2.6" fill="#2563eb" />
        {/if}
      </g>
    </svg>
  {/if}
</span>

<style>
  .face {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .initial {
    display: block;
  }
  .low {
    transform: translateY(20%); /* under the hat */
  }
  .cut {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .over {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
</style>
