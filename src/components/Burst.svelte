<script>
  // A small burst of confetti where a task or habit was just ticked (milestone 7).
  // Decoration only; phones set to reduce motion don't get it.
  import { bitsFor } from '../lib/holidayBits.js';
  import { theme } from '../lib/theme.svelte.js';
  import { celebration } from '../lib/celebrate.svelte.js';

  const COLORS = ['var(--pink)', 'var(--blue)', 'var(--lavender)', 'var(--mint)', 'var(--butter)', 'var(--peach)'];
  const LIFE = 900; // ms, as long as the animation
  let bursts = $state([]);
  let tap = null; // the last tap: { x, y, at }

  function pieces() {
    const bits = bitsFor(theme.holiday, theme.drawn);
    const colors = bits?.colors || COLORS;
    return Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * 2 * Math.PI + Math.random() * 0.4;
      const reach = 46 + Math.random() * 50;
      return {
        dx: Math.cos(angle) * reach,
        dy: Math.sin(angle) * reach - 26,
        turn: Math.random() * 540 - 270,
        w: 6 + (i % 3) * 3,
        h: 6 + ((i + 1) % 3) * 4,
        color: colors[i % colors.length],
        path: theme.drawn ? bits.path : null, // a color theme's own shapes
      };
    });
  }

  // Start where the finger was, or at the focused button when it was the keyboard.
  function spot() {
    if (tap && performance.now() - tap.at < 1000) return tap;
    const r = document.activeElement?.getBoundingClientRect();
    return r ? { x: r.left + Math.min(28, r.width / 2), y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
  }

  let seen = celebration.burst;
  $effect(() => {
    if (celebration.burst === seen) return;
    seen = celebration.burst;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { x, y } = spot();
    const burst = { id: seen, x, y, pieces: pieces() };
    bursts = [...bursts.slice(-3), burst];
    setTimeout(() => (bursts = bursts.filter((b) => b.id !== burst.id)), LIFE);
  });
</script>

<svelte:window onpointerup={(e) => (tap = { x: e.clientX, y: e.clientY, at: performance.now() })} />

<div class="layer" aria-hidden="true">
  {#each bursts as b (b.id)}
    <div class="burst" style:left="{b.x}px" style:top="{b.y}px">
      {#each b.pieces as p, i (i)}
        <span
          style:width="{p.path ? 12 + p.w : p.w}px"
          style:height="{p.path ? 12 + p.w : p.h}px"
          style:background={p.path ? null : p.color}
          style:--dx="{p.dx}px"
          style:--dy="{p.dy}px"
          style:--turn="{p.turn}deg"
        >{#if p.path}<svg viewBox="-9 -9 18 18"><path d={p.path} fill={p.color} /></svg>{/if}</span>
      {/each}
    </div>
  {/each}
</div>

<style>
  .layer {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 6;
  }
  .burst {
    position: absolute;
  }
  .burst span {
    position: absolute;
    border-radius: 3px;
    animation: pop 0.9s cubic-bezier(0.15, 0.7, 0.4, 1) both;
  }
  @keyframes pop {
    from {
      transform: translate(-50%, -50%) scale(0.4);
    }
    60% {
      opacity: 1;
    }
    to {
      transform: translate(calc(var(--dx) - 50%), calc(var(--dy) + 34px)) rotate(var(--turn));
      opacity: 0;
    }
  }
</style>
