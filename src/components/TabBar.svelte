<script>
  // Tab bar, styled as in the Style 1 design: Today, Tasks, Planner, Habits, Me.
  // At the bottom on a phone, a rail on the left on anything wider (milestone 9.5).
  import { nav, goTo } from '../lib/tab.svelte.js';

  const TABS = [
    { key: 'today', label: 'Today', color: 'var(--pink)', icon: 'var(--icon-today)' },
    { key: 'tasks', label: 'Tasks', color: 'var(--blue)', icon: 'var(--icon-tasks)' },
    { key: 'planner', label: 'Planner', color: 'var(--lavender)', icon: 'var(--icon-planner)' },
    { key: 'habits', label: 'Habits', color: 'var(--mint)', icon: 'var(--icon-habits)' },
    { key: 'me', label: 'Me', color: 'var(--butter)', icon: 'var(--icon-me)' },
  ];
</script>

<nav aria-label="Main">
  {#each TABS as t (t.key)}
    <button
      type="button"
      class="tab"
      aria-current={nav.tab === t.key ? 'page' : undefined}
      style:--on={t.color}
      style:--icon={t.icon}
      onclick={() => goTo(t.key)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {#if t.key === 'today'}
          <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
        {:else if t.key === 'tasks'}
          <rect x="3" y="3" width="18" height="18" rx="5" /><path d="M8 12l3 3 5-6" />
        {:else if t.key === 'planner'}
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" />
        {:else if t.key === 'me'}
          <circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
        {:else}
          <path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" />
        {/if}
      </svg>
      {t.label}
    </button>
  {/each}
</nav>

<style>
  nav {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(14px + env(safe-area-inset-bottom));
    width: calc(100% - 24px);
    max-width: 496px;
    display: flex;
    gap: 2px;
    padding: 6px;
    border-radius: 22px;
    background: var(--nav);
    box-shadow: var(--nav-shadow);
    z-index: 4;
  }
  .tab {
    flex: 1;
    height: 56px;
    border: 0;
    border-radius: 16px;
    background: transparent;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .tab svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: var(--icon);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .tab[aria-current='page'] {
    background: var(--tab-on, var(--on));
    color: var(--tab-on-ink, var(--on-pastel));
  }
  .tab[aria-current='page'] svg {
    stroke: var(--tab-on-ink, var(--on-pastel));
  }
  /* Tablets and up: a rail beside the screen (sizes in app.css). It keeps to the content's
     left edge on a very wide window. */
  @media (min-width: 700px) {
    nav {
      left: calc(max(0px, 50% - var(--screen) / 2) + 16px + env(safe-area-inset-left));
      top: 50%;
      bottom: auto;
      transform: translateY(-50%);
      width: 88px;
      flex-direction: column;
      gap: 6px;
    }
    .tab {
      flex: none;
      height: 64px;
      font-size: 12px;
    }
  }
  /* Its top lines up with the Planner's Week/Month switch, and stays there on every tab. On a
     window too short for that it's centered, as above. */
  @media (min-width: 700px) and (min-height: 560px) {
    nav {
      top: calc(140px + env(safe-area-inset-top));
      transform: none;
    }
  }
  @media (min-width: 900px) and (min-height: 560px) {
    nav {
      top: calc(154px + env(safe-area-inset-top)); /* the two-pane layout has more room under the header */
    }
  }
  /* A phone on its side */
  @media (min-width: 700px) and (max-height: 420px) {
    nav {
      gap: 2px;
    }
    .tab {
      height: 52px;
      gap: 2px;
    }
  }
</style>
