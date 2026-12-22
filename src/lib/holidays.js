// Holiday themes (milestone 7): a look that turns on by itself for one day only.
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
];

/** The holiday on a local calendar day ("YYYY-MM-DD"), or null. */
export const holidayFor = (iso) => HOLIDAYS.find((h) => h.isOn(iso)) || null;
