<script>
  // The Planner's month view (milestone 9): one month, Sunday to Saturday, with dots on busy days.
  import { shortDate } from '../lib/dates.js';
  import { monthDays } from '../lib/planner.js';

  let { month, picked, today, items, onPick } = $props();

  const cells = $derived(monthDays(month, items));
  const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  function label(d) {
    const parts = [shortDate(d.iso)];
    if (d.iso === today) parts.push('today');
    if (d.open) parts.push(`${d.open} due`);
    if (d.done) parts.push(`${d.done} done`);
    if (!d.open && !d.done) parts.push('nothing due');
    return parts.join(', ');
  }
</script>

<div class="month card" role="group" aria-label="Month">
  {#each DOW as d, k (k)}<span class="dow mono" aria-hidden="true">{d}</span>{/each}
  {#each cells as d, k (d?.iso ?? k)}
    {#if d}
      <button
        type="button"
        class="cell"
        class:on={d.iso === picked}
        class:today={d.iso === today}
        class:past={d.iso < today}
        aria-pressed={d.iso === picked}
        aria-label={label(d)}
        onclick={() => onPick(d.iso)}
      >
        <span class="num">{d.num}</span>
        <span class="dots">
          {#each d.dots as color (color)}<span class="dot" style:background={d.iso === picked ? 'var(--on-pastel)' : color}></span>{/each}
        </span>
      </button>
    {:else}
      <span></span>
    {/if}
  {/each}
</div>

<style>
  .month {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 2px;
    padding: 10px 6px 6px;
  }
  .dow {
    padding-bottom: 4px;
    text-align: center;
    font-size: 11px;
    font-weight: 700;
    color: var(--muted);
  }
  .cell {
    height: 48px;
    border: 0;
    border-radius: 14px;
    padding: 0;
    background: transparent;
    color: var(--ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
  }
  .cell.past {
    color: var(--muted);
  }
  .cell.today {
    color: var(--ink);
    box-shadow: inset 0 0 0 2px var(--lavender);
  }
  .cell.on {
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .num {
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
  }
  .dots {
    height: 7px;
    display: flex;
    gap: 3px;
  }
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
</style>
