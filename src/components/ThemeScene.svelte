<script>
  // The little scene along the bottom of Today's progress card, one for each color theme.
  // It moves along as things get done: `share` goes from 0 to 1.
  //   ocean: a fish swims to a treasure chest        sunset: the sun goes down
  //   forest: trees grow                             bubblegum: a bubble gets blown up
  //   galaxy: a rocket flies to another planet
  //   arcade: a robot runs past the coins to the flag   dino: a T. rex walks to a volcano
  //   speedway: a race car gets to the finish           gameday: a football flies between the posts
  //   soccer: a player dribbles up and scores
  let { name, share = 0 } = $props();
  const done = $derived(share >= 1);
  const wave = (y, h) => `M-80 ${y}q20 -${h} 40 0${'t40 0'.repeat(11)}V72H-80Z`;
  const TREES = [22, 70, 116, 164, 212, 262, 312];
  const grown = (i) => 0.28 + 0.72 * Math.min(1, Math.max(0, share * TREES.length - i));
  const STARS = [[14, 12], [58, 30], [96, 8], [138, 22], [176, 6], [214, 32], [246, 12], [326, 8], [120, 50], [200, 54]];
  const COINS = [84, 122, 160, 198, 236];
  const CROWD = Array.from({ length: 44 }, (_, i) => [4 + ((i * 15.6) % 340), i < 22 ? 18 : 27, ['#ffc93d', '#ff7a6b', '#ffffff', '#8fd3ff', '#ffa95c'][(i * 3) % 5]]);
  const POP = [[-30, -14], [-14, -30], [10, -30], [28, -14], [30, 8], [-32, 8]];
</script>

{#snippet crowd()}
  {#each CROWD as [x, y, c], i (i)}<circle cx={x} cy={y} r="4" fill={c} class:cheer={done} style:animation-delay="{-(i % 5) * 0.12}s" />{/each}
{/snippet}

{#snippet ball()}
  <circle r="7" fill="#fff" stroke="#16202b" stroke-width="1.3" />
  <path d="M0 -4.5L4.3 -1.4L2.6 3.6H-2.6L-4.3 -1.4Z" transform="scale(.72)" fill="#16202b" />
  <path d="M0 -4.5V-9.5M4.3 -1.4L9 -3M2.6 3.6L5.6 7.7M-2.6 3.6L-5.6 7.7M-4.3 -1.4L-9 -3" transform="scale(.72)" stroke="#16202b" stroke-width="1.8" />
{/snippet}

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
  {:else if name === 'arcade'}
    <path d="M0 20h20v-6h30v6h14v6h-64zM118 12h34v-6h26v6h14v6h-74zM246 22h24v-6h30v6h16v6h-70z" fill="#23284a" />
    <path d="M0 58H340V70H0Z" fill="#6b4be0" /><path d="M0 58H340V62H0Z" fill="#b8e62e" /><path d="M20 66h12M70 66h12M120 66h12M170 66h12M220 66h12M270 66h12M320 66h12" stroke="#4a2fb0" stroke-width="4" />
    {#each COINS as x, i (x)}{#if 34 + share * 232 < x - 6}<rect x={x - 5} y="34" width="10" height="12" rx="2" fill="#ffc93d" class="twinkle" style:animation-delay="{-i * 0.4}s" /><rect x={x - 1} y="37" width="2" height="6" fill="#d9951a" />{/if}{/each}
    <path d="M300 58V14" stroke="#d7dbec" stroke-width="4" /><g class="go" style:transform="translate(302px, {done ? 14 : 42}px)"><path d="M0 0h20v4h-4v4h4v4h-20z" fill={done ? '#b8e62e' : '#ff5d6c'} /></g>
    <g class="go" style:transform="translate({34 + share * 232}px, 58px)">
      <g class="hop">
        <path d="M-8 -24h16v14h-16z" fill="#4cc3ff" /><path d="M-6 -21h12v6h-12z" fill="#12141f" /><path d="M-4 -20h3v3h-3zM1 -20h3v3h-3z" fill="#b8e62e" />
        <path d="M-1 -30h2v6h-2z" fill="#4cc3ff" /><path d="M-3 -32h6v3h-6z" fill="#ff5d6c" /><path d="M-6 -10h12v6h-12z" fill="#2c8fd0" /><path d="M-6 -4h4v4h-4zM2 -4h4v4h-4zM-11 -10h3v5h-3zM8 -10h3v5h-3z" fill="#4cc3ff" />
      </g>
    </g>
  {:else if name === 'dino'}
    <path d="M0 50Q60 36 130 48T340 44V70H0Z" fill="#c98f4e" />
    <g transform="translate(298 60)">
      {#if done}
        <path d="M-4 -44Q-16 -60 -26 -46M4 -44Q16 -60 26 -46M0 -46V-58" stroke="#ff6b35" stroke-width="5" stroke-linecap="round" fill="none" class="twinkle" />
      {:else}<circle cx="2" cy="-50" r="5" fill="#fff" opacity=".55" class="bob" />{/if}
      <path d="M-34 0L-11 -42H11L34 0Z" fill="#7a4a34" /><path d="M-11 -42H11L14 -36L7 {done ? -8 : -28}L2 -34L-5 {done ? -16 : -30}L-14 -36Z" fill="#ff6b35" />
    </g>
    <path d="M0 60Q90 52 180 60T340 58V70H0Z" fill="#8f6a35" />
    <g transform="translate(70 60)"><path d="M0 0Q-3 -16 2 -26" stroke="#6b4a24" stroke-width="4" fill="none" /><path d="M2 -26Q-12 -34 -16 -22M2 -26Q14 -36 20 -24M2 -26Q-4 -38 -12 -36" stroke="#3f8a4a" stroke-width="5" stroke-linecap="round" fill="none" /></g>
    <g class="go" style:transform="translate({36 + share * 196}px, 62px)">
      <g class="bob">
        <path d="M-30 -14Q-22 -8 -14 -16Q-8 -24 2 -26V-38Q2 -44 8 -44H20Q26 -44 26 -38V-32H14V-29H22V-26H13Q14 -16 8 -9H8V0H1V-8H-6V0H-13V-9Q-24 -6 -30 -14Z" fill="#4f9d58" stroke="#4f9d58" stroke-width="2" stroke-linejoin="round" />
        <path d="M12 -20h6v3" stroke="#4f9d58" stroke-width="3" fill="none" stroke-linecap="round" /><circle cx="11" cy="-38" r="2.2" fill="#fff" /><circle cx="11.5" cy="-38" r="1.1" fill="#211c14" /><path d="M-8 -12Q2 -12 6 -22" stroke="#a5d58a" stroke-width="3" fill="none" stroke-linecap="round" />
      </g>
    </g>
  {:else if name === 'speedway'}
    <path d="M0 26h340v10H0z" fill="#4b4f5c" /><path d="M0 31h340" stroke="#8a90a0" stroke-width="3" stroke-dasharray="3 9" />
    <path d="M0 36H340V70H0Z" fill="#565b69" /><path d="M0 38.500H340" stroke="#fff" stroke-width="5" /><path d="M0 38.500H340" stroke="#e0303a" stroke-width="5" stroke-dasharray="14 14" />
    <path d="M0 63H340" stroke="#fff" stroke-width="2.5" stroke-dasharray="18 14" opacity=".7" />
    <g transform="translate(306 0)"><path d="M0 36V70M6 36V70M12 36V70" stroke="#fff" stroke-width="6" stroke-dasharray="6 6" /><path d="M6 42V70" stroke="#23252c" stroke-width="6" stroke-dasharray="6 6" />
      <g class:bob={done}><path d="M-2 40V2" stroke="#d7dbe5" stroke-width="3" /><path d="M0 3h28v18h-28z" fill="#fff" /><path d="M0 3h7v6h-7zM14 3h7v6h-7zM7 9h7v6h-7zM21 9h7v6h-7zM0 15h7v6h-7zM14 15h7v6h-7z" fill="#23252c" /></g></g>
    <g class="go" style:transform="translate({40 + share * 218}px, 52px)">
      {#if !done}<path d="M-40 -6H-54M-38 0H-60M-40 5H-50" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6" class="twinkle" />{/if}
      <path d="M-34 -14V-6H-28V-14ZM-31 5V-2Q-20 -8 -8 -8L-3 -15H6L10 -7L32 -1Q36 1 35 5Z" fill="#ff4a4f" /><path d="M-36 -15H-26" stroke="#23252c" stroke-width="4" /><circle cx="2" cy="-14" r="5" fill="#ffc93d" /><path d="M2 -15H7" stroke="#23252c" stroke-width="3" />
      <circle cx="-19" cy="5" r="7" fill="#17181d" /><circle cx="-19" cy="5" r="3" fill="#cfd3dc" /><circle cx="21" cy="5" r="7" fill="#17181d" /><circle cx="21" cy="5" r="3" fill="#cfd3dc" />
    </g>
  {:else if name === 'gameday'}
    <path d="M0 14H340V34H0Z" fill="#2c4f96" />{@render crowd()}
    <path d="M0 32H340V70H0Z" fill="#4fa84f" /><path d="M264 32H340V70H264Z" fill="#e8702a" /><path d="M0 34H340M24 34V70M72 34V70M120 34V70M168 34V70M216 34V70M264 34V70" stroke="#fff" stroke-width="2.5" />
    <path d="M36 44v4M48 44v4M60 44v4M84 44v4M96 44v4M108 44v4M132 44v4M144 44v4M156 44v4M180 44v4M192 44v4M204 44v4M228 44v4M240 44v4M252 44v4" stroke="#fff" stroke-width="2" opacity=".7" />
    <path d="M304 60V38M286 6V38H322V6" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <g class="go" style:transform="translate({28 + share * 276}px, {54 - Math.sin(share * Math.PI) * 14 - share * 30}px) rotate({-20 + share * 380}deg)">
      <path d="M-15 0Q-8 -9 0 -9T15 0Q8 9 0 9T-15 0Z" fill="#8a4523" stroke="#5a2a0c" /><path d="M-9 -6Q-7 0 -9 6M9 -6Q7 0 9 6" stroke="#fff" stroke-width="2.4" fill="none" /><path d="M-5 0H5M-3 -2V2M0 -2V2M3 -2V2" stroke="#fff" stroke-width="1.4" />
    </g>
    {#if done}<text x="144" y="64" text-anchor="middle" class="goal">IT’S GOOD!</text>{/if}
  {:else if name === 'soccer'}
    <path d="M26 34V6M196 34V6" stroke="#9fb3c8" stroke-width="3" /><path d="M12 0h28v9h-28zM182 0h28v9h-28z" fill="#5d7189" />
    {#each [17, 26, 35, 187, 196, 205] as x (x)}<circle cx={x} cy="4.5" r="3" fill="#fff6c2" class:twinkle={done} />{/each}
    <path d="M0 16H340V34H0Z" fill="#0a2e3a" />{@render crowd()}
    <path d="M0 32H340V70H0Z" fill="#2f9e4f" /><path d="M0 32H50L30 70H0ZM100 32H150V70H90ZM200 32H250L262 70H206Z" fill="#3bb05d" /><path d="M0 34H340M232 34L214 70" stroke="#fff" stroke-width="2.5" />
    <path d="M276 62V16H332V62" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" /><path d="M278 25H330M278 34H330M278 43H330M278 52H330M287 18V62M296 18V62M305 18V62M314 18V62M323 18V62" stroke="#fff" opacity=".6" />
    <!-- the keeper, who dives the wrong way -->
    <g class="go" style:transform="translate({done ? 288 : 300}px, {done ? 58 : 62}px) rotate({done ? -68 : 0}deg)">
      <path d="M-3 0V-10M4 0V-10" stroke="#1d2433" stroke-width="4" stroke-linecap="round" /><path d="M-4 -21L-11 -29M5 -21L12 -29" stroke="#ffc93d" stroke-width="4" stroke-linecap="round" />
      <rect x="-6" y="-24" width="13" height="15" rx="4" fill="#ffc93d" /><circle cx="-11.5" cy="-30" r="3" fill="#ff7a2f" /><circle cx="12.5" cy="-30" r="3" fill="#ff7a2f" /><circle cx=".5" cy="-30" r="5.5" fill="#c08352" /><path d="M-5 -31Q-5 -37 .5 -37T6 -31Q0 -34 -5 -31Z" fill="#1f1a1c" />
    </g>
    <g class="go" style:transform="translate({24 + share * 196}px, 64px)">
      <g class:cheer={done}>
        <path d="M-1 -12L-8 -2M3 -12L9 -4" stroke="#8f5a35" stroke-width="4.5" stroke-linecap="round" /><path d="M-9 0h5M8 -2l5 -1" stroke="#fff" stroke-width="4" stroke-linecap="round" />
        <path d={done ? 'M-3 -24L-10 -36M5 -24L12 -36' : 'M-3 -23L-10 -17M5 -23L12 -19'} stroke="#8f5a35" stroke-width="4" stroke-linecap="round" />
        <path d="M-6 -14H7V-9H1.5L.5 -11L-1 -9H-7Z" fill="#fff" /><rect x="-6" y="-27" width="13" height="15" rx="4" fill="#e0303a" /><path d="M.5 -23V-16" stroke="#fff" stroke-width="2.5" />
        <circle cx="1" cy="-33" r="6" fill="#8f5a35" /><path d="M-5.5 -32Q-7 -41 1.5 -40.5Q8 -40 7 -35Q0 -38 -5.5 -32Z" fill="#1f1a1c" /><circle cx="4" cy="-33" r="1" fill="#1f1a1c" />
      </g>
    </g>
    <g class="go" style:transform="translate({done ? 319 : 46 + share * 196}px, {done ? 32 : 60}px) rotate({share * 1080}deg)">{@render ball()}</g>
    {#if done}<text x="112" y="60" text-anchor="middle" class="goal">GOAL!</text>{/if}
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
  .hop {
    animation: hop 0.5s ease-in-out infinite alternate;
  }
  .cheer {
    animation: hop 0.25s ease-in-out infinite alternate;
  }
  @keyframes hop {
    to {
      translate: 0 -3px;
    }
  }
  .goal {
    fill: #fff;
    stroke: #23703a;
    stroke-width: 6px;
    stroke-linejoin: round;
    paint-order: stroke;
    font: 700 22px var(--font-ui);
    letter-spacing: 0.06em;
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
    .hop,
    .cheer,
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
