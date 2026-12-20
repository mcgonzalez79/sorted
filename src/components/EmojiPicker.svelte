<script>
  // Full emoji picker (milestone 5), opened from the add-task sheet: search, categories,
  // and recently used emoji first. The emoji list loads the first time it opens.
  import { loadEmojiData, searchEmoji } from '../lib/emoji.js';

  let { onPick } = $props();

  // One emoji stands for each category in the tab strip.
  const TAB_ICONS = { smileys: '😀', people: '👋', nature: '🐶', food: '🍕', activities: '⚽', travel: '🚲', objects: '💡', symbols: '❤️', flags: '🏁' };

  let dialog;
  let grid;
  let data = $state(null);
  let failed = $state(false);
  let query = $state('');
  let tab = $state('smileys');
  let recent = $state([]);
  let chosen = $state(null);

  const tabs = $derived([
    ...(recent.length ? [{ key: 'recent', label: 'Recently used', icon: '🕘' }] : []),
    ...(data?.groups || []).map((g) => ({ ...g, icon: TAB_ICONS[g.key] })),
  ]);
  const names = $derived(new Map((data?.emoji || []).map((e) => [e[0], e[1]])));
  const results = $derived(data && query.trim() ? searchEmoji(data.emoji, query) : null);
  const shown = $derived.by(() => {
    if (!data) return [];
    if (results) return results.map((e) => e[0]);
    if (tab === 'recent') return recent;
    const g = data.groups.findIndex((x) => x.key === tab);
    return data.emoji.filter((e) => e[3] === g).map((e) => e[0]);
  });
  const heading = $derived(results ? 'Search results' : tabs.find((t) => t.key === tab)?.label || '');

  /** Open the picker. `recentList` comes first; `current` is the task's emoji, if any. */
  export function open(recentList = [], current = null) {
    recent = recentList;
    chosen = current;
    query = '';
    tab = recentList.length ? 'recent' : 'smileys';
    dialog.showModal();
    if (!data) load();
  }

  async function load() {
    failed = false;
    try {
      data = await loadEmojiData();
    } catch (e) {
      console.error(e);
      failed = true;
    }
  }

  function pickTab(key) {
    tab = key;
    query = '';
    if (grid) grid.scrollTop = 0;
  }

  function pick(e) {
    dialog.close();
    onPick(e);
  }

  function backdrop(e) {
    if (e.target === dialog) dialog.close();
  }
</script>

<dialog bind:this={dialog} class="picker" aria-labelledby="picker-title" onclick={backdrop}>
  <div class="inner">
    <span class="grip" aria-hidden="true"></span>
    <div class="head">
      <h2 id="picker-title">Pick an emoji</h2>
      <button class="icon-btn" type="button" aria-label="Close" onclick={() => dialog.close()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>

    <div class="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      <label class="sr-only" for="emoji-search">Search emoji</label>
      <input
        id="emoji-search"
        bind:value={query}
        type="search"
        placeholder="Search, like “dog” or “pizza”"
        autocomplete="off"
        enterkeyhint="search"
      />
    </div>

    {#if !results}
      <div class="tabs" role="group" aria-label="Categories">
        {#each tabs as t (t.key)}
          <button type="button" class="tab" aria-pressed={tab === t.key} aria-label={t.label} title={t.label} onclick={() => pickTab(t.key)}>
            <span aria-hidden="true">{t.icon}</span>
          </button>
        {/each}
      </div>
    {/if}

    <p class="label section" aria-live="polite">{heading}</p>

    <div class="grid-wrap" bind:this={grid}>
      {#if failed}
        <div class="msg">
          <p>Couldn’t load the emoji. Check your connection.</p>
          <button type="button" class="retry" onclick={load}>Try again</button>
        </div>
      {:else if !data}
        <p class="msg" aria-busy="true">Loading emoji…</p>
      {:else if results && results.length === 0}
        <p class="msg">No emoji match “{query.trim()}”. Try another word.</p>
      {:else}
        <div class="grid">
          {#each shown as e (e)}
            <button
              type="button"
              class="emoji"
              aria-pressed={chosen === e}
              aria-label={names.get(e) || e}
              onclick={() => pick(e)}>{e}</button
            >
          {/each}
        </div>
      {/if}
    </div>

    {#if chosen}
      <button type="button" class="btn btn-ghost clear" onclick={() => pick(null)}>No emoji</button>
    {/if}
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 520px;
    height: min(640px, calc(100dvh - 48px));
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
  .inner {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 12px 20px calc(16px + env(safe-area-inset-bottom));
  }
  .grip {
    align-self: center;
    width: 44px;
    height: 5px;
    border-radius: 999px;
    background: var(--line);
    flex: none;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .icon-btn {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    border: 0;
    background: var(--bg);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .icon-btn svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .search {
    position: relative;
    flex: none;
  }
  .search svg {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 20px;
    height: 20px;
    fill: none;
    stroke: var(--muted);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .search input {
    width: 100%;
    height: 50px;
    border-radius: 16px;
    border: 2px solid transparent;
    background: var(--bg);
    padding: 0 14px 0 44px;
    font-size: 16px;
    font-weight: 500;
    outline: none;
  }
  .search input:focus {
    border-color: var(--lavender);
  }
  .tabs {
    display: flex;
    gap: 4px;
    overflow-x: auto;
    margin: 0 -20px;
    padding: 0 20px;
    scrollbar-width: none;
    flex: none;
  }
  .tabs::-webkit-scrollbar {
    display: none;
  }
  .tab {
    flex: none;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 14px;
    background: transparent;
    font-size: 22px;
    line-height: 1;
    padding: 0;
    cursor: pointer;
  }
  .tab[aria-pressed='true'] {
    background: var(--lavender);
  }
  .section {
    margin: 0;
    flex: none;
  }
  .grid-wrap {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    margin: 0 -20px;
    padding: 0 14px 8px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
  }
  .emoji {
    height: 48px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    font-size: 28px;
    line-height: 1;
    padding: 0;
    cursor: pointer;
  }
  .emoji:hover {
    background: var(--bg);
  }
  .emoji[aria-pressed='true'] {
    background: var(--butter);
    box-shadow: inset 0 0 0 2px var(--ink);
  }
  .msg {
    margin: 24px 6px;
    color: var(--muted);
    font-size: 15px;
    text-align: center;
  }
  .msg p {
    margin: 0 0 12px;
  }
  .retry {
    min-height: 48px;
    padding: 0 18px;
    border: 0;
    border-radius: 14px;
    background: var(--blue);
    color: var(--on-pastel);
    font-weight: 700;
    cursor: pointer;
  }
  .clear {
    flex: none;
    min-height: 48px;
  }
</style>
