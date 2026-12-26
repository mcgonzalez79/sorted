<script>
  import { toast, hideToast } from '../lib/toast.svelte.js';
  import { restoreTask } from '../lib/tasks.svelte.js';

  let { today } = $props();

  async function undo() {
    const t = hideToast();
    if (t?.undo) await restoreTask(t.undo, today);
  }
</script>

{#if toast.current}
  <div class="toast mono" role="status">
    <span>{toast.current.text}</span>
    {#if toast.current.undo}<button type="button" onclick={undo}>Undo</button>{/if}
  </div>
{/if}

<style>
  .toast {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(96px + env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 6px 6px 20px;
    min-height: 48px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--bg);
    font-size: 14px;
    font-weight: 700;
    white-space: nowrap;
    z-index: 5;
  }
  /* No tab bar at the bottom: sit lower, centered on the screen beside the rail. */
  @media (min-width: 700px) {
    .toast {
      left: calc(50% + var(--rail) / 2);
      bottom: calc(24px + env(safe-area-inset-bottom));
    }
  }
  .toast:not(:has(button)) {
    padding-right: 20px;
  }
  .toast button {
    min-height: 40px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: var(--butter);
    color: var(--on-pastel);
    font: 700 14px var(--font-mono);
    cursor: pointer;
  }
  :global([data-theme='dark']) .toast {
    background: var(--mint);
    color: var(--on-pastel);
  }
  :global([data-theme='dark']) .toast button {
    background: var(--on-pastel);
    color: var(--mint);
  }
</style>
