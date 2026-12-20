<script>
  // Friendly empty state (milestone 5): the tab's pastel shapes, a big line, a small line,
  // and optional buttons underneath.
  import Shapes from './Shapes.svelte';

  let { tab, title, line, children } = $props();
</script>

<div class="empty-state">
  <Shapes {tab} />
  <p class="big">{title}</p>
  {#if line}<p class="line">{line}</p>{/if}
  {#if children}<div class="actions">{@render children()}</div>{/if}
</div>

<style>
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 12px 8px 4px;
  }
  .big {
    margin: 14px 0 0;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .line {
    margin: 4px 0 0;
    max-width: 32ch;
    font-size: 15px;
    font-weight: 500;
    color: var(--muted);
  }
  .actions {
    margin-top: 14px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }
</style>
