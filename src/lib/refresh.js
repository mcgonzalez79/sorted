// Pull-to-refresh: fetch the newest version of the app if there is one, then reload,
// which also loads fresh tasks. Home-screen apps on iPhone have no pull-to-refresh of their own.

/** Wait until a newly found service worker takes over, or give up after `ms`. */
function activated(sw, ms) {
  return new Promise((resolve) => {
    if (!sw || sw.state === 'activated') return resolve();
    const timer = setTimeout(resolve, ms);
    sw.addEventListener('statechange', () => {
      if (sw.state === 'activated' || sw.state === 'redundant') {
        clearTimeout(timer);
        resolve();
      }
    });
  });
}

export async function refreshApp() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.update();
      await activated(reg.installing || reg.waiting, 8000);
    }
  } catch {
    // Offline or no service worker: a plain reload still works from the cache.
  }
  location.reload();
}

/** How far the indicator moves for a finger pull of `dy` px (it lags behind, then stops). */
export function pullDistance(dy, max = 110) {
  if (dy <= 0) return 0;
  return Math.min(max, dy * 0.5);
}
