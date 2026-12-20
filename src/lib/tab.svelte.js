// Which tab is showing. Remembered on the phone so the app reopens where you left it.
const KEY = 'sorted.tab';
const TABS = ['today', 'tasks', 'planner', 'habits', 'me'];

function stored() {
  try {
    const t = localStorage.getItem(KEY);
    return TABS.includes(t) ? t : 'today';
  } catch {
    return 'today';
  }
}

export const nav = $state({ tab: stored() });

export function goTo(tab) {
  nav.tab = tab;
  try {
    localStorage.setItem(KEY, tab);
  } catch {
    /* private mode: just don't remember */
  }
}
