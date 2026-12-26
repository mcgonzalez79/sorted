import { addDays } from './dates.js';

// Holiday themes (milestones 7 and 7.5): a look that turns on by itself for one day only.
// Colors live in tokens.css under [data-holiday="<key>"]. Pure, so it can be unit tested.
const parts = (iso) => iso.split('-').map(Number);

/** Is this the nth given weekday of a month? (0 = Sunday; Thanksgiving is the 4th Thursday of November) */
function isNthWeekday(iso, month, weekday, n) {
  const [y, m, d] = parts(iso);
  return m === month && Math.ceil(d / 7) === n && new Date(y, m - 1, d).getDay() === weekday;
}

export const HOLIDAYS = [
  {
    key: 'valentines',
    name: 'Valentine’s Day',
    isOn: (iso) => iso.endsWith('-02-14'),
    hello: 'Happy Valentine’s',
    allDone: 'All sorted.\nLove that for you.',
    bar: { light: '#FFF2F5', dark: '#26141D' }, // phone status bar, same as --bg
  },
  {
    key: 'stpatricks',
    name: 'St. Patrick’s Day',
    isOn: (iso) => iso.endsWith('-03-17'),
    hello: 'Happy St. Patrick’s',
    allDone: 'All sorted.\nNo luck needed.',
    bar: { light: '#F3F9E6', dark: '#14210F' },
  },
  {
    key: 'cinco',
    name: 'Cinco de Mayo',
    isOn: (iso) => iso.endsWith('-05-05'),
    hello: 'Happy Cinco de Mayo',
    allDone: 'All sorted.\n¡Qué bien!',
    bar: { light: '#FFF6EC', dark: '#221812' },
  },
  {
    key: 'july4',
    name: '4th of July',
    isOn: (iso) => iso.endsWith('-07-04'),
    hello: 'Happy 4th of July',
    allDone: 'All sorted.\nCue the fireworks.',
    bar: { light: '#F2F6FD', dark: '#0F1830' },
  },
  {
    key: 'halloween',
    name: 'Halloween',
    isOn: (iso) => iso.endsWith('-10-31'),
    hello: 'Happy Halloween',
    allDone: 'All sorted.\nScary good.',
    bar: { light: '#FFF4E6', dark: '#1A1324' },
  },
  {
    key: 'thanksgiving',
    name: 'Thanksgiving',
    isOn: (iso) => isNthWeekday(iso, 11, 4, 4),
    hello: 'Happy Thanksgiving',
    allDone: 'All sorted.\nGo get some pie.',
    bar: { light: '#FAEFDF', dark: '#211812' },
  },
  {
    key: 'christmas',
    name: 'Christmas',
    isOn: (iso) => iso.endsWith('-12-25'),
    hello: 'Merry Christmas',
    allDone: 'All sorted.\nYou sleighed.',
    bar: { light: '#F1F7F2', dark: '#15231D' },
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
