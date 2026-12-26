<script>
  // The avatar maker, a sheet opened from the big avatar on the Me tab: pick a character, hair,
  // hat, glasses and background. Every choice is drawn on your own avatar, and saves by itself.
  import Avatar from './Avatar.svelte';
  import BadgeIcon from './BadgeIcon.svelte';
  import { BACKS, BASES, GLASSES, HAIRS, HAIR_COLORS, HATS, SKINS, dress, hasSkin, isUnlocked } from '../lib/avatar.js';
  import { badgeOf } from '../lib/badges.js';
  import { badges } from '../lib/badges.svelte.js';
  import { profile, initialOf, wearAvatar, flushAvatar } from '../lib/profile.svelte.js';

  let { level } = $props();
  let dialog;
  let tab = $state('base');
  let note = $state('');

  const TABS = $derived([
    { key: 'base', name: 'Character', list: BASES },
    ...(profile.avatar.base === 'person' ? [{ key: 'hair', name: 'Hair and skin', list: HAIRS }] : hasSkin(profile.avatar) ? [{ key: 'skin', name: 'Skin', list: [] }] : []),
    { key: 'hat', name: 'Hats', list: HATS },
    { key: 'eyes', name: 'Glasses', list: GLASSES },
    { key: 'back', name: 'Background', list: [] },
  ]);
  const now = $derived(TABS.find((t) => t.key === tab) || TABS[0]);
  const open = (x) => isUnlocked(x, level, badges.earned) || profile.avatar[now.key] === x.key;

  export function show() {
    note = '';
    dialog.showModal();
  }

  function pick(x) {
    if (!open(x)) return (note = x.badge ? `${x.name} comes with the “${badgeOf(x.badge).name}” badge.` : `${x.name} unlocks at level ${x.level}.`);
    note = '';
    wear({ [now.key]: x.key });
  }

  function wear(change) {
    wearAvatar(change, () => (note = 'Couldn’t save that. Check your connection and try again.'));
  }

  // Saves for good right away when leaving
  $effect(() => flushAvatar);
</script>

{#snippet dots(key, colors, names)}
  <div class="dots" role="group" aria-label={names}>
    {#each colors as c, i (i)}
      <button type="button" class="dot" class:auto={!c} style:background={c} aria-pressed={profile.avatar[key] === i} aria-label={c ? `${names} ${i + 1}` : 'Usual color'} onclick={() => wear({ [key]: i })}></button>
    {/each}
  </div>
{/snippet}

<dialog bind:this={dialog} aria-labelledby="maker-title" onclose={flushAvatar} onclick={(e) => e.target === dialog && dialog.close()}>
  <div class="sheet">
    <div class="head">
      <h2 id="maker-title">Your avatar</h2>
      <button type="button" class="done" onclick={() => dialog.close()}>Done</button>
    </div>

    <div class="stage"><div class="big"><Avatar initial={initialOf(profile.name)} avatar={profile.avatar} /></div></div>

    <div class="tabs" role="group" aria-label="What to change">
      {#each TABS as t (t.key)}
        <button type="button" aria-pressed={now.key === t.key} onclick={() => ((tab = t.key), (note = ''))}>{t.name}</button>
      {/each}
    </div>

    <p class="note" role="status">{note}</p>

    <div class="choices">
      {#if now.key === 'hair'}
        <p class="mono k">SKIN</p>
        {@render dots('skin', SKINS, 'Skin color')}
        <p class="mono k">HAIR COLOR</p>
        {@render dots('dye', HAIR_COLORS, 'Hair color')}
        <p class="mono k">HAIR</p>
      {/if}
      {#if now.key === 'skin'}
        {@render dots('skin', SKINS, 'Skin color')}
      {:else if now.key === 'back'}
        {@render dots('back', BACKS, 'Background color')}
      {:else}
        <div class="grid">
          {#each now.list as x (x.key)}
            <button type="button" class="choice" class:locked={!open(x)} aria-pressed={profile.avatar[now.key] === x.key} onclick={() => pick(x)}>
              <span class="small"><Avatar initial={initialOf(profile.name)} avatar={dress(now.key === 'hair' ? { ...profile.avatar, hat: 'none' } : profile.avatar, { [now.key]: x.key })} /></span>
              <span class="name">{x.name}</span>
              {#if !open(x) && x.badge}
                <span class="mono lock"><BadgeIcon badge={badgeOf(x.badge)} size={20} />BADGE</span>
              {:else if !open(x)}
                <span class="mono lock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>LVL {x.level}</span>
              {/if}
            </button>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 520px;
    height: min(720px, calc(100dvh - 24px));
    max-height: none;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 30px 30px 0 0;
    background: var(--card);
    color: var(--ink);
    overflow: hidden;
  }
  dialog::backdrop {
    background: rgba(18, 18, 24, 0.38);
  }
  dialog[open] {
    animation: up 0.22s ease-out;
  }
  @keyframes up {
    from {
      transform: translateY(40px);
      opacity: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }
  .sheet {
    height: 100%;
    padding: 16px 0 0;
    display: flex;
    flex-direction: column;
  }
  .head {
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h2 {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .done {
    min-height: 48px;
    padding: 0 20px;
    border: 0;
    border-radius: 14px;
    background: var(--button);
    color: var(--button-ink);
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }
  .stage {
    flex: none;
    margin: 12px 20px;
    padding: 44px 0 20px; /* room for the hats */
    border-radius: 24px;
    background: var(--bg);
    display: flex;
    justify-content: center;
  }
  .big,
  .small {
    background: var(--butter);
    color: var(--on-pastel);
    font-weight: 700;
  }
  .big {
    width: 128px;
    height: 128px;
    border-radius: 42px;
    font-size: 56px;
  }
  .tabs {
    flex: none;
    padding: 2px 20px;
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs button {
    flex: none;
    min-height: 44px;
    padding: 0 14px;
    border: 1.5px solid var(--line);
    border-radius: 14px;
    background: transparent;
    color: var(--muted);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .tabs button[aria-pressed='true'] {
    border-color: transparent;
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .note {
    min-height: 20px;
    margin: 8px 20px 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--headline);
  }
  .choices {
    flex: 1;
    min-height: 0;
    padding: 4px 20px calc(24px + env(safe-area-inset-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .k {
    margin: 8px 0 4px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    gap: 6px;
  }
  .choice {
    padding: 24px 4px 8px; /* room for the hats */
    border: 2px solid transparent;
    border-radius: 18px;
    background: none;
    color: var(--ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    cursor: pointer;
  }
  .choice[aria-pressed='true'] {
    border-color: var(--ink);
  }
  .small {
    width: 60px;
    height: 60px;
    border-radius: 20px;
    font-size: 27px;
  }
  .locked {
    color: var(--muted);
  }
  .locked .small {
    opacity: 0.6;
  }
  .name {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.2;
  }
  .lock {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 700;
  }
  .lock svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.6;
    stroke-linecap: round;
  }
  .dots {
    margin: 0 -4px;
    display: flex;
    flex-wrap: wrap;
  }
  .dot {
    width: 48px;
    height: 48px;
    border: 5px solid var(--card);
    border-radius: 50%;
    box-shadow: inset 0 0 0 1.5px rgba(128, 128, 150, 0.4);
    cursor: pointer;
  }
  .dot.auto {
    background: conic-gradient(var(--butter) 50%, var(--bg) 0);
  }
  .dot[aria-pressed='true'] {
    outline: 3px solid var(--ink);
    outline-offset: -3px;
  }
</style>
