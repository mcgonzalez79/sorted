// Light/dark mode. 'system' ("Match device") follows the phone's setting; 'light' and
// 'dark' are manual choices made in the profile sheet. Saved on this phone only.
// A holiday's look sits on top of either mode, for that day only (see holidays.js).
import { isoDay } from './dates.js';
import { comingUp, holidayFor } from './holidays.js';

const KEY = 'sorted.theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');

export const theme = $state({ choice: localStorage.getItem(KEY) || 'system', resolved: 'light', holiday: null, previewing: false });

let day = isoDay();
let preview = null; // never saved, so reopening the app always ends a preview

function apply() {
  theme.resolved = theme.choice === 'system' ? (media.matches ? 'dark' : 'light') : theme.choice;
  theme.holiday = preview || holidayFor(day);
  theme.previewing = !!preview;
  const root = document.documentElement;
  root.dataset.theme = theme.resolved;
  if (theme.holiday) root.dataset.holiday = theme.holiday.key;
  else delete root.dataset.holiday;
  const bar = theme.holiday?.bar || { light: '#F6F4FF', dark: '#1C1C26' };
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar[theme.resolved]);
}

export function setTheme(choice) {
  theme.choice = choice;
  localStorage.setItem(KEY, choice);
  apply();
}

/** Tell the theme which day it is, so a holiday's look starts and ends at midnight. */
export function setThemeDay(iso) {
  if (iso !== day) preview = null; // the real day wins at midnight
  day = iso;
  apply();
}

/** Show the next holiday's look early, then the one after, then stop. Returns the holiday being previewed, or null. */
export function nextHolidayPreview() {
  const list = comingUp(day);
  preview = list[list.indexOf(preview) + 1] || null;
  apply();
  return preview;
}

media.addEventListener('change', apply);
apply();
