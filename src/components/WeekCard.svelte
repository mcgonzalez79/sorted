<script>
  // This week, Monday to Sunday (Style 1 design): the more of a day's habits got ticked,
  // the stronger its square. `week` comes from weekGrid in lib/habits.js.
  let { week } = $props();

  const words = (d) =>
    d.future ? 'still to come' : d.total === 0 ? 'no habits' : `${d.done} of ${d.total} habits done`;
</script>

<section class="week card" aria-label="This week">
  <p class="mono k">THIS WEEK</p>
  <ul>
    {#each week as d (d.iso)}
      <li>
        <span class="sr-only">{d.name}{d.today ? ', today' : ''}: {words(d)}</span>
        <span
          class="sq"
          class:on={d.level > 0}
          class:off={!d.future && d.total === 0}
          style:opacity={d.level > 0 ? Math.max(0.35, d.level) : null}
          aria-hidden="true"
        ></span>
        <span class="mono d" class:today={d.today} aria-hidden="true">{d.letter}</span>
      </li>
    {/each}
  </ul>
</section>

<style>
  .week {
    padding: 14px 16px;
    border-radius: 22px;
    min-width: 0;
  }
  .k {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  ul {
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  li {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .sq {
    width: 100%;
    aspect-ratio: 1;
    box-sizing: border-box;
    border-radius: 6px;
    border: 1.5px dashed var(--dash);
  }
  .sq.on {
    border: 0;
    background: var(--mint);
  }
  /* A day with no habits is a plain square, not an empty one. */
  .sq.off {
    border: 0;
    background: var(--line);
  }
  .d {
    font-size: 10px;
    font-weight: 700;
    color: var(--muted);
  }
  .d.today {
    padding: 0 4px;
    border-radius: 4px;
    background: var(--ink);
    color: var(--card);
  }
</style>
