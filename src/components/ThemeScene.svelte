<script>
  // The little scene along the bottom of Today's progress card, one for each color theme.
  // It moves along as things get done: `share` goes from 0 to 1.
  //   ocean: a fish swims to a treasure chest        sunset: the sun goes down
  //   forest: trees grow                             bubblegum: a bubble gets blown up
  //   galaxy: a rocket flies to another planet
  let { name, share = 0 } = $props();
  const done = $derived(share >= 1);
  const wave = (y, h) => `M-80 ${y}q20 -${h} 40 0${'t40 0'.repeat(11)}V72H-80Z`;
  const TREES = [22, 70, 116, 164, 212, 262, 312];
  const grown = (i) => 0.28 + 0.72 * Math.min(1, Math.max(0, share * TREES.length - i));
  const STARS = [[14, 12], [58, 30], [96, 8], [138, 22], [176, 6], [214, 32], [246, 12], [326, 8], [120, 50], [200, 54]];
  const POP = [[-30, -14], [-14, -30], [10, -30], [28, -14], [30, 8], [-32, 8]];
</script>

<svg class="scene" viewBox="0 0 340 70" aria-hidden="true">
  {#if name === 'ocean'}
    <path d={wave(16, 7)} fill="#3fa9d6" class="drift slow" /><path d={wave(24, 8)} fill="#1f86b8" class="drift" />
    <path d="M30 70q-6 -12 0 -20t0 -14M42 70q6 -10 0 -18" stroke="#5fd39a" stroke-width="5" stroke-linecap="round" fill="none" />
    <g transform="translate(300 52)">
      <path d="M-18 -4Q-18 -15 0 -15Q18 -15 18 -4Z" fill="#a8622b" class="lid" class:open={done} />
      {#if done}<circle cx="-7" cy="-5" r="4" fill="#ffd23f" /><circle cx="2" cy="-7" r="4.5" fill="#ffe27a" /><circle cx="9" cy="-4" r="4" fill="#ffd23f" />{/if}
      <rect x="-18" y="-4" width="36" height="18" rx="2" fill="#c47a3a" /><rect x="-4" y="-6" width="8" height="9" rx="2" fill="#ffd23f" />
    </g>
    <g class="go" style:transform="translate({40 + share * 212}px, 46px)">
      <g class="bob">
        <path d="M-12 0L-24 -8V8Z" fill="#ff8f3d" stroke="#ff8f3d" stroke-width="3" stroke-linejoin="round" /><ellipse rx="17" ry="11" fill="#ffa24d" />
        <path d="M2 -11Q-3 0 2 11Q-3 12 -6 10.5Q-10 0 -6 -10.5Q-2 -12 2 -11Z" fill="#fff" /><circle cx="9" cy="-2" r="2.4" fill="#0f2733" />
        <circle cx="23" cy="-9" r="2.5" fill="none" stroke="#cdf2fd" stroke-width="1.5" /><circle cx="28" cy="-16" r="1.8" fill="none" stroke="#cdf2fd" stroke-width="1.5" />
      </g>
    </g>
  {:else if name === 'sunset'}
    <g class="go" style:transform="translate(170px, {22 + share * 40}px)">
      <circle r="30" fill="#ffe08a" opacity=".45" /><circle r="21" fill="#fff0a8" />
    </g>
    {#if done}{#each STARS as [x, y], i (i)}<circle cx={x} cy={y / 1.6} r="1.8" fill="#fff" class="twinkle" style:animation-delay="{-i * 0.4}s" />{/each}{/if}
    <path d="M0 52Q50 30 100 50T210 48T340 42V70H0Z" fill="#b0508c" /><path d="M0 60Q90 46 180 58T340 54V70H0Z" fill="#6d3578" />
    <g transform="translate(292 62)" fill="none">
      <path d="M0 6Q-6 -20 2 -36" stroke="#3a1c48" stroke-width="5" stroke-linecap="round" />
      <path d="M2 -36Q-14 -48 -24 -32M2 -36Q18 -50 28 -32M2 -36Q-10 -34 -14 -20M2 -36Q14 -34 18 -20" stroke="#3a1c48" stroke-width="6" stroke-linecap="round" />
    </g>
    <path d="M40 24q5 -6 9 0q4 -6 9 0M66 14q4 -5 7 0q3 -5 7 0" stroke="#6d3578" stroke-width="2.5" stroke-linecap="round" fill="none" />
  {:else if name === 'forest'}
    <path d="M0 54Q80 44 170 53T340 50V70H0Z" fill="#79b356" />
    {#each TREES as x, i (x)}
      <g transform="translate({x} {58 + (i % 2) * 4})">
        <g class="grow" style:transform="scale({grown(i)})">
          <rect x="-3" y="-10" width="6" height="11" rx="1.5" fill="#7a4a24" />
          {#if i % 3 === 1}
            <circle cy="-26" r="17" fill="#4fa564" /><circle cx="-6" cy="-32" r="6" fill="#7cc77f" />
          {:else}
            <path d="M0 -50L11 -32H6L15 -20H8L18 -8H-18L-8 -20H-15L-6 -32H-11Z" fill={i % 2 ? '#2b7d4c' : '#36915a'} />
          {/if}
        </g>
      </g>
    {/each}
    <path d="M0 64Q100 57 200 63T340 62V70H0Z" fill="#5f9b43" />
    {#if done}
      <g transform="translate(140 60)" class="bob">
        <path d="M-14 -14L-11 -4L-3 -8ZM14 -14L11 -4L3 -8Z" fill="#e8762c" stroke="#e8762c" stroke-width="2" stroke-linejoin="round" />
        <path d="M-15 -5Q0 -12 15 -5Q12 4 0 9Q-12 4 -15 -5Z" fill="#f28a3a" /><path d="M-15 -5Q-6 -3 0 8Q6 -3 15 -5Q12 4 0 9Q-12 4 -15 -5Z" fill="#fff3e2" />
        <circle cx="-6" cy="-1" r="1.7" fill="#2b1b10" /><circle cx="6" cy="-1" r="1.7" fill="#2b1b10" /><circle cy="7.5" r="2.2" fill="#2b1b10" />
      </g>
    {/if}
  {:else if name === 'bubblegum'}
    <path d="M0 58Q20 48 40 58T80 58T120 58T160 58T200 58T240 58T280 58T320 58T360 58V70H0Z" fill="#fff" />
    {#each [[24, 40, '#a77bff'], [250, 38, '#7fd8ff'], [282, 28, '#ff5fb4'], [316, 40, '#ffd23f']] as [x, y, c] (x)}
      <path d="M{x} {y}V64" stroke="#d9a3c4" stroke-width="3" /><circle cx={x} cy={y} r="12" fill={c} /><path d="M{x} {y}q3 -5 6 -1t-4 8t-10 -5t6 -11" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" />
    {/each}
    <g transform="translate(90 40)">
      <circle r="21" fill="#ffe27a" /><path d="M-21 -2A21 21 0 0 1 21 -2Q8 -12 -4 -11Q-14 -10 -21 -2Z" fill="#7a3f9c" />
      {#if done}<path d="M-9 1q3 -4 6 0M3 1q3 -4 6 0M-6 9q6 6 12 0" stroke="#33152b" stroke-width="2.4" fill="none" stroke-linecap="round" />
      {:else}<circle cx="-6" cy="0" r="2.3" fill="#33152b" /><circle cx="6" cy="0" r="2.3" fill="#33152b" /><circle cx="12" cy="8" r="2.5" fill="#c4218a" />{/if}
    </g>
    {#if done}
      <g transform="translate(140 36)">
        {#each POP as [x, y], i (i)}<path d="M0 5.5C-8.5 -.5 -5.5 -6 0 -2.5C5.5 -6 8.5 -.5 0 5.5Z" fill={i % 2 ? '#c4218a' : '#a77bff'} transform="translate({x} {y})" class="twinkle" style:animation-delay="{-i * 0.3}s" />{/each}
      </g>
    {:else}
      <g transform="translate(103 47)">
        <g class="grow" style:transform="scale({0.2 + share * 0.8})"><circle cx="30" cy="-10" r="31" fill="#ff5fb4" /><path d="M14 -24q6 -9 16 -9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" /></g>
      </g>
    {/if}
  {:else if name === 'galaxy'}
    {#each STARS as [x, y], i (i)}<circle cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} fill={i % 3 ? '#fff' : '#ffe47c'} class="twinkle" style:animation-delay="{-i * 0.4}s" />{/each}
    <circle cx="16" cy="84" r="40" fill="#5b8def" /><path d="M-4 58q10 -5 18 2t16 0" stroke="#86ecb8" stroke-width="6" stroke-linecap="round" fill="none" />
    <path d="M52 48Q170 -8 268 36" stroke="#fff" stroke-width="2" stroke-dasharray="1 8" stroke-linecap="round" opacity=".6" fill="none" />
    <circle cx="300" cy="46" r="19" fill="#ff9ed8" /><path d="M283 40Q264 52 270 56Q280 60 310 50Q336 40 330 35Q327 32 317 37" stroke="#ffe47c" stroke-width="4" fill="none" stroke-linecap="round" />
    {#if done}<path d="M300 28V8" stroke="#fff" stroke-width="2.5" stroke-linecap="round" /><path d="M300 8l15 5 -15 5z" fill="#86ecb8" />{/if}
    <g class="go" style:transform="translate({54 + share * 206}px, {44 - Math.sin(share * Math.PI) * 26 - share * 10}px) rotate({52 + share * 62}deg)">
      <path d="M-5 9L-9 17L-2 13ZM5 9L9 17L2 13Z" fill="#ff7a9a" /><path d="M-3 13L0 23L3 13Z" fill="#ffc93d" class="flame" />
      <path d="M0 -17Q9 -7 6 12H-6Q-9 -7 0 -17Z" fill="#fff" /><circle cy="-3" r="3.3" fill="#5b8def" />
    </g>
  {/if}
</svg>

<style>
  .scene {
    display: block;
    width: 100%;
    height: auto;
    overflow: hidden;
  }
  .go,
  .grow {
    transition: transform var(--pace, 0.9s) ease-in-out;
  }
  .drift {
    animation: drift 7s linear infinite;
  }
  .slow {
    animation-duration: 11s;
    animation-direction: reverse;
  }
  .bob {
    animation: bob 2.4s ease-in-out infinite alternate;
  }
  .twinkle {
    animation: twinkle 1.6s ease-in-out infinite alternate;
  }
  .flame {
    animation: twinkle 0.25s linear infinite alternate;
  }
  .lid {
    transform-origin: 18px -4px;
    transition: transform 0.5s;
  }
  .lid.open {
    transform: rotate(38deg);
  }
  @keyframes drift {
    to {
      transform: translateX(80px);
    }
  }
  @keyframes bob {
    from {
      translate: 0 -1.5px;
    }
    to {
      translate: 0 1.5px;
    }
  }
  @keyframes twinkle {
    from {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .drift,
    .bob,
    .twinkle,
    .flame {
      animation: none;
    }
    .go,
    .grow,
    .lid {
      transition: none;
    }
  }
</style>
