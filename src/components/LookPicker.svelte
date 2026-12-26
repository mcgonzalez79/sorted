<script>
  // Color themes on the Me tab, with the level that unlocks each.
  // Tapping a color theme plays its Today card once; a locked one is also on for a few seconds.
  import LookSwatch from './LookSwatch.svelte';
  import ThemeScene from './ThemeScene.svelte';
  import { LOOKS, lookOf } from '../lib/looks.js';
  import { saveLook } from '../lib/profile.svelte.js';
  import { theme, endPeek, peekLook } from '../lib/theme.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';

  let { level } = $props();

  // What's on stays yours, even if unticking something drops you below its level
  const open = (x, on) => on || x.level <= level;

  async function wear(key) {
    if (!(await saveLook(key))) showToast({ text: 'COULDN’T SAVE THAT' }, 2500);
  }

  const shown = $derived(lookOf(theme.peek || theme.look));
  let played = $state(0.15); // how far along the preview's scene is
  let timer;
  function play() {
    clearTimeout(timer);
    played = 0;
    timer = setTimeout(() => (played = 1), 400);
  }

  function pickLook(l) {
    play();
    if (open(l, theme.look === l.key)) return wear(l.key);
    peekLook(l.key);
    showToast({ text: `${l.name.toUpperCase()} · LEVEL ${l.level}` }, 2500);
  }

  // Leaving the tab ends a peek
  $effect(() => () => {
    clearTimeout(timer);
    endPeek();
  });
</script>

{#snippet tag(x, on)}
  <span class="mono tag">
    {#if on}
      ON
    {:else if open(x, on)}
      <span class="sr-only">unlocked</span>
    {:else}
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
      <span aria-hidden="true">LVL {x.level}</span><span class="sr-only">unlocks at level {x.level}</span>
    {/if}
  </span>
{/snippet}

<section aria-labelledby="looks-title">
  <h2 id="looks-title">Color themes</h2>
  {#key shown.key}
    <div class="preview" data-look={shown.key} data-theme={theme.resolved}>
      <p>{shown.name}<span class="mono">{theme.peek ? 'PEEK' : 'YOUR TODAY CARD'}</span></p>
      {#if shown.plain}
        <div class="plain"><span style:width="{played * 100}%"></span></div>
      {:else}
        <ThemeScene name={shown.key} share={played} />
      {/if}
    </div>
  {/key}
  <div class="card grid">
    {#each LOOKS as l (l.key)}
      {@const on = theme.look === l.key}
      <button type="button" class:on class:locked={!open(l, on)} aria-pressed={on} onclick={() => pickLook(l)}>
        <LookSwatch look={l} />
        <span class="name">{l.name}</span>
        {@render tag(l, on)}
      </button>
    {/each}
  </div>
  <p class="note">
    {theme.holiday ? `${theme.holiday.name} colors are on today. Your theme comes back tomorrow.` : 'Pastel and Slate are yours from the start. The others have their own drawings, and a Today card that moves as you get things done. Tap a locked one for a peek.'}
  </p>
</section>

<style>
  h2 {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 600;
  }
  .preview {
    --pace: 3.5s;
    position: relative;
    margin-bottom: 10px;
    padding-top: 12px;
    border-radius: 22px;
    background: var(--hero, var(--pink));
    color: var(--hero-ink, var(--on-pastel));
    overflow: hidden;
  }
  /* The plain themes have no scene, just the plain bar; same height, so the themes below don't jump */
  .plain {
    aspect-ratio: 340 / 70;
    padding: 0 16px;
    display: flex;
    align-items: center;
  }
  .plain::before {
    content: '';
    position: absolute;
    left: 16px;
    right: 16px;
    height: 10px;
    border-radius: 999px;
    background: rgba(18, 18, 24, 0.18);
  }
  .plain span {
    height: 10px;
    border-radius: 999px;
    background: var(--on-pastel);
    transition: width var(--pace) ease-in-out;
    z-index: 1;
  }
  .preview p {
    margin: 0 16px 8px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 16px;
    font-weight: 700;
  }
  .preview .mono {
    font-size: 11px;
    letter-spacing: 0.06em;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    padding: 8px;
  }
  button {
    padding: 8px 8px 6px;
    border: 2px solid transparent;
    border-radius: 18px;
    background: none;
    color: var(--ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
    cursor: pointer;
  }
  button.on {
    border-color: var(--ink);
  }
  .name {
    margin-top: 2px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.2;
  }
  .locked {
    color: var(--muted);
  }
  .tag {
    min-height: 16px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--muted);
  }
  .on .tag {
    color: var(--good);
  }
  .tag svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .note {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--muted);
  }
</style>
