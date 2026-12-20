// One toast at the bottom of the screen, shared by every tab:
// either a quick cheer ("NICE WORK") or "Task deleted · Undo".
export const toast = $state({ current: null }); // { text, undo? }

let timer;

export function showToast(t, ms) {
  clearTimeout(timer);
  toast.current = t;
  timer = setTimeout(() => (toast.current = null), ms);
}

export function hideToast() {
  clearTimeout(timer);
  const t = toast.current;
  toast.current = null;
  return t;
}
