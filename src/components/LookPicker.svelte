<script>
  // Color themes and avatar items on the Me tab, with the level that unlocks each.
  // Tapping a locked color theme shows it for a few seconds.
  import Avatar from './Avatar.svelte';
  import LookSwatch from './LookSwatch.svelte';
  import { AVATARS, LOOKS } from '../lib/looks.js';
  import { profile, initialOf, saveOutfit } from '../lib/profile.svelte.js';
  import { theme, endPeek, peekLook } from '../lib/theme.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';

  let { level } = $props();

  // What's on stays yours, even if unticking something drops you below its level
  const open = (x, on) => on || x.level <= level;

  async function wear(change) {
    if (!(await saveOutfit(change))) showToast({ text: 'COULDN’T SAVE THAT' }, 2500);
  }

  function pickLook(l) {
    if (open(l, theme.look === l.key)) return wear({ look: l.key });
    if (!theme.holiday) peekLook(l.key);
    showToast({ text: `${l.name.toUpperCase()} · LEVEL ${l.level}` }, 2500);
  }

  function pickAvatar(a) {
    if (open(a, profile.avatar === a.key)) return wear({ avatar: a.key });
    showToast({ text: `${a.name.toUpperCase()} · LEVEL ${a.level}` }, 2500);
  }

  $effect(() => endPeek); // leaving the tab ends a peek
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
    {theme.holiday ? `${theme.holiday.name} colors are on today. Your theme comes back tomorrow.` : 'Tap a locked one for a quick peek.'}
  </p>
</section>

<section aria-labelledby="avatar-title">
  <h2 id="avatar-title">Avatar</h2>
  <div class="card grid">
    {#each AVATARS as a (a.key)}
      {@const on = profile.avatar === a.key}
      <button type="button" class:on class:locked={!open(a, on)} aria-pressed={on} onclick={() => pickAvatar(a)}>
        <span class="face"><Avatar initial={initialOf(profile.name)} item={a.key} /></span>
        <span class="name">{a.name}</span>
        {@render tag(a, on)}
      </button>
    {/each}
  </div>
</section>

<style>
  h2 {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 600;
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
  .face {
    width: 52px;
    height: 52px;
    margin: 20px 0 4px; /* room for the hats */
    border-radius: 17px;
    background: var(--butter);
    color: var(--on-pastel);
    font-size: 23px;
    font-weight: 700;
  }
  .note {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--muted);
  }
</style>
