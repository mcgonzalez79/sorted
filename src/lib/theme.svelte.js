// Light/dark mode. 'system' ("Match device") follows the phone's setting; 'light' and
// 'dark' are manual choices made in the profile sheet. Saved on this phone only.
// A color theme (`look`, milestone 8) changes the colors of either mode. It's saved in the
// profile (profile.svelte.js); the copy on this phone is only so the app opens in it right away.
// A holiday's look takes over from it, for that day only (see holidays.js).
import { isoDay } from './dates.js';
import { comingUp, holidayFor } from './holidays.js';
import { lookOf } from './looks.js';

const KEY = 'sorted.theme';
const LOOK_KEY = 'sorted.look';
const PEEK_MS = 7000;
const media = window.matchMedia('(prefers-color-scheme: dark)');

export const theme = $state({
  choice: localStorage.getItem(KEY) || 'system',
  resolved: 'light',
  holiday: null,
  previewing: false,
  look: lookOf(localStorage.getItem(LOOK_KEY)).key,
  peek: null, // a locked color theme being shown for a few seconds
  drawn: null, // the color theme whose drawings are on screen: null for the plain ones and on holidays
});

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
  // Only one of the two is ever set, so their colors never mix
  const look = lookOf(theme.peek || theme.look);
  theme.drawn = look.plain || theme.holiday ? null : look.key;
  if (look.key === 'pastel' || theme.holiday) delete root.dataset.look;
  else root.dataset.look = look.key;
  const bar = theme.holiday?.bar || look.bar;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar[theme.resolved]);
}

export function setTheme(choice) {
  theme.choice = choice;
  localStorage.setItem(KEY, choice);
  apply();
}

/** Use a color theme. Anything unknown (or null) is the usual Pastel. */
export function setLook(key) {
  endPeek();
  theme.look = lookOf(key).key;
  localStorage.setItem(LOOK_KEY, theme.look);
  apply();
}

let peekTimer;

/** Show a locked color theme for a few seconds. */
export function peekLook(key) {
  clearTimeout(peekTimer);
  theme.peek = key;
  peekTimer = setTimeout(endPeek, PEEK_MS);
  apply();
}

export function endPeek() {
  clearTimeout(peekTimer);
  if (!theme.peek) return;
  theme.peek = null;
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
