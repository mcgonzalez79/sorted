import { addDays } from './dates.js';

// Holiday themes (milestones 7 and 7.5): a look that turns on by itself for one day only.
// Colors live in tokens.css under [data-holiday="<key>"]. Pure, so it can be unit tested.
export const HOLIDAYS = [
  {
    key: 'christmas',
    name: 'Christmas',
    isOn: (iso) => iso.endsWith('-12-25'),
    hello: 'Merry Christmas',
    allDone: 'All sorted.\nYou sleighed.',
    bar: { light: '#F1F7F2', dark: '#15231D' }, // phone status bar, same as --bg
  },
  {
    key: 'newyear-eve',
    name: 'New Year’s Eve',
    isOn: (iso) => iso.endsWith('-12-31'),
    hello: 'Last day of {year}', // greeting() fills in the year
    allDone: 'All sorted.\nSee you next year.',
    bar: { light: '#FBF6EA', dark: '#14142B' },
  },
  {
    key: 'newyear',
    name: 'New Year’s Day',
    isOn: (iso) => iso.endsWith('-01-01'),
    hello: 'Happy New Year',
    allDone: 'All sorted.\n1 for 1 this year.',
    bar: { light: '#FBF6EA', dark: '#14142B' },
  },
];

/** The holiday on a local calendar day ("YYYY-MM-DD"), or null. */
export const holidayFor = (iso) => HOLIDAYS.find((h) => h.isOn(iso)) || null;

/** Every holiday, soonest first, counting from the day after `iso`. */
export function comingUp(iso) {
  const list = [];
  for (let n = 1; n <= 366 && list.length < HOLIDAYS.length; n++) {
    const h = holidayFor(addDays(iso, n));
    if (h && !list.includes(h)) list.push(h);
  }
  return list;
}
