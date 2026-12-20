// Light/dark mode. 'system' follows the phone's setting; 'light' and 'dark' are
// manual choices (the switch on the Me tab comes in a later milestone).
const KEY = 'sorted.theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');

export const theme = $state({ choice: localStorage.getItem(KEY) || 'system', resolved: 'light' });

function apply() {
  theme.resolved = theme.choice === 'system' ? (media.matches ? 'dark' : 'light') : theme.choice;
  document.documentElement.dataset.theme = theme.resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.resolved === 'dark' ? '#1C1C26' : '#F6F4FF');
}

export function setTheme(choice) {
  theme.choice = choice;
  localStorage.setItem(KEY, choice);
  apply();
}

media.addEventListener('change', apply);
apply();
