// Keep the app up to date. Home-screen apps otherwise only pick up a new version
// after a close and reopen or two. When the app opens or comes back on screen it
// asks for a newer version; once a new version takes over, the page reloads so
// it's in use straight away (the reload also loads fresh tasks). The reload waits
// while a sheet or dialog is open, so nobody loses a task they're typing.

let pending = false;
let watching = false;

function reloadIfIdle() {
  if (pending && !document.querySelector('dialog[open]')) location.reload();
}

/** Call once: reload when a new version takes over from the one running now. */
export function watchForUpdates() {
  const sw = navigator.serviceWorker;
  if (!sw || watching) return;
  watching = true;
  // The very first install also "takes over", but nothing older is running then.
  let firstInstall = !sw.controller;
  sw.addEventListener('controllerchange', () => {
    if (firstInstall) {
      firstInstall = false;
      return;
    }
    pending = true;
    reloadIfIdle();
  });
  // A sheet closing is a good moment for a reload that had to wait.
  document.addEventListener('close', reloadIfIdle, true);
}

/** Ask the server for a newer version (on open and whenever the app comes back). */
export async function checkForUpdate() {
  reloadIfIdle();
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
  } catch {
    // Offline: try again next time.
  }
}

/**
 * The "Refresh app" button in the profile sheet, and pull-to-refresh in the
 * home-screen app (PullRefresh.svelte): fetch the newest version if
 * there is one, then reload, which also loads fresh tasks.
 */
export async function refreshApp() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.update();
      const sw = reg.installing || reg.waiting;
      if (sw) {
        // Give a new version a moment to take over before reloading.
        await new Promise((resolve) => {
          const timer = setTimeout(resolve, 8000);
          sw.addEventListener('statechange', () => {
            if (sw.state === 'activated' || sw.state === 'redundant') {
              clearTimeout(timer);
              resolve();
            }
          });
        });
      }
    }
  } catch {
    // Offline or no service worker: a plain reload still works from the cache.
  }
  location.reload();
}

/** How far the pull indicator moves for a finger pull of `dy` px (it lags behind, then stops). */
export function pullDistance(dy, max = 110) {
  if (dy <= 0) return 0;
  return Math.min(max, dy * 0.5);
}
