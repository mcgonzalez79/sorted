<script>
  // Pull down from the top of any screen to refresh: checks for a new version of
  // the app and reloads with fresh tasks. Touch only; ignored while a sheet is open.
  import { onMount } from 'svelte';
  import { pullDistance, refreshApp } from '../lib/refresh.js';

  const READY = 70; // indicator distance that counts as a refresh

  let dist = $state(0);
  let busy = $state(false);
  let start = null;

  const ready = $derived(dist >= READY);

  onMount(() => {
    function down(e) {
      if (busy || e.touches.length !== 1 || window.scrollY > 0) return;
      if (document.querySelector('dialog[open]')) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, axis: null };
    }
    function move(e) {
      if (!start) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      if (!start.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        start.axis = dy > 0 && Math.abs(dy) > Math.abs(dx) ? 'down' : 'other';
      }
      if (start.axis !== 'down' || window.scrollY > 0) {
        if (start.axis === 'down') dist = 0;
        return;
      }
      dist = pullDistance(dy);
    }
    function up() {
      if (!start) return;
      start = null;
      if (dist >= READY) {
        busy = true;
        dist = READY;
        refreshApp();
      } else dist = 0;
    }
    const opts = { passive: true };
    window.addEventListener('touchstart', down, opts);
    window.addEventListener('touchmove', move, opts);
    window.addEventListener('touchend', up, opts);
    window.addEventListener('touchcancel', up, opts);
    return () => {
      window.removeEventListener('touchstart', down);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
      window.removeEventListener('touchcancel', up);
    };
  });
</script>

{#if dist > 0 || busy}
  <div
    class="pull"
    class:ready
    class:busy
    style:transform="translate(-50%, {dist - 52}px)"
    role="status"
    aria-label={busy ? 'Refreshing' : ready ? 'Let go to refresh' : 'Pull to refresh'}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true" style:transform={busy ? null : `rotate(${dist * 3}deg)`}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" />
    </svg>
  </div>
{/if}

<style>
  .pull {
    position: fixed;
    top: env(safe-area-inset-top);
    left: 50%;
    z-index: 50;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--card);
    color: var(--muted);
    box-shadow: var(--card-shadow), 0 4px 14px rgba(0, 0, 0, 0.12);
    pointer-events: none;
    transition: background 0.15s, color 0.15s;
  }
  .pull.ready,
  .pull.busy {
    background: var(--lavender);
    color: var(--on-pastel);
  }
  svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .busy svg {
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .busy svg {
      animation: none;
    }
  }
</style>
