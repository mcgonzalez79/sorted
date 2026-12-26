// What levels unlock (milestone 8): color themes (here) and avatar parts (avatar.js), something
// new at every level from 2 to 10. A theme's colors live in tokens.css under [data-look="<key>"]; `bar` is the
// phone's status bar, the same as --bg. Its drawings are in ThemeArt, ThemeScene,
// Logo and holidayBits.js.
// Pure, so it can be unit tested.
import { PARTS } from './avatar.js';

export const LOOKS = [
  { key: 'pastel', name: 'Pastel', level: 1, bar: { light: '#F6F4FF', dark: '#1C1C26' } },
  { key: 'ocean', name: 'Ocean', level: 2, bar: { light: '#E9F6FB', dark: '#0F2029' } },
  { key: 'arcade', name: 'Arcade', level: 2, bar: { light: '#EFF1F7', dark: '#12141F' } },
  { key: 'sunset', name: 'Sunset', level: 3, bar: { light: '#FFF1E8', dark: '#28171F' } },
  { key: 'dino', name: 'Dino', level: 4, bar: { light: '#F8F1E2', dark: '#211B13' } },
  { key: 'forest', name: 'Forest', level: 5, bar: { light: '#F0F6E8', dark: '#17211A' } },
  { key: 'soccer', name: 'Soccer', level: 5, bar: { light: '#F0F7F1', dark: '#0F1F17' } },
  { key: 'speedway', name: 'Speedway', level: 6, bar: { light: '#F2F3F5', dark: '#17181D' } },
  { key: 'gameday', name: 'Game day', level: 7, bar: { light: '#EDF3FC', dark: '#101A2E' } },
  { key: 'bubblegum', name: 'Bubblegum', level: 8, bar: { light: '#FFEFF8', dark: '#271628' } },
  { key: 'galaxy', name: 'Galaxy', level: 10, bar: { light: '#EEEDFF', dark: '#0E0C22' } },
];

export const lookOf = (key) => LOOKS.find((l) => l.key === key) || LOOKS[0];

/** Everything that unlocks after level `from`, up to and including level `to`. */
export function unlocksBetween(from, to) {
  const now = (x) => x.level > from && x.level <= to;
  return [
    ...LOOKS.filter(now).map((x) => ({ kind: 'look', ...x })),
    // part: which part of the avatar it is (base, hair, hat or eyes)
    ...Object.entries(PARTS).flatMap(([part, list]) => list.filter(now).map((x) => ({ kind: 'avatar', part, ...x }))),
  ];
}

/** "Unlocks: Ocean theme, Arcade theme, Beanie.", or '' when a level unlocks nothing. */
export function unlockLine(level) {
  const list = unlocksBetween(level - 1, level).map((u) => (u.kind === 'look' ? `${u.name} theme` : u.name));
  return list.length ? `Unlocks: ${list.join(', ')}.` : '';
}
