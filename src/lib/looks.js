// What levels unlock (milestone 8): color themes and avatar items, one new thing at every level
// from 2 to 10. A theme's colors live in tokens.css under [data-look="<key>"]; `bar` is the
// phone's status bar, the same as --bg. Avatar items are drawn in Avatar.svelte.
// Pure, so it can be unit tested.
export const LOOKS = [
  { key: 'pastel', name: 'Pastel', level: 1, bar: { light: '#F6F4FF', dark: '#1C1C26' } },
  { key: 'ocean', name: 'Ocean', level: 2, bar: { light: '#E9F6FB', dark: '#0F2029' } },
  { key: 'sunset', name: 'Sunset', level: 3, bar: { light: '#FFF1E8', dark: '#28171F' } },
  { key: 'forest', name: 'Forest', level: 5, bar: { light: '#F0F6E8', dark: '#17211A' } },
  { key: 'bubblegum', name: 'Bubblegum', level: 8, bar: { light: '#FFEFF8', dark: '#271628' } },
  { key: 'galaxy', name: 'Galaxy', level: 10, bar: { light: '#EEEDFF', dark: '#0E0C22' } },
];

export const AVATARS = [
  { key: 'none', name: 'Just me', level: 1 },
  { key: 'headband', name: 'Ninja band', level: 4 },
  { key: 'headphones', name: 'Headphones', level: 6 },
  { key: 'wizard', name: 'Wizard hat', level: 7 },
  { key: 'shades', name: 'Star shades', level: 9 },
  { key: 'crown', name: 'Crown', level: 10 },
];

export const lookOf = (key) => LOOKS.find((l) => l.key === key) || LOOKS[0];
export const avatarOf = (key) => AVATARS.find((a) => a.key === key) || AVATARS[0];

/** Everything that unlocks after level `from`, up to and including level `to`. */
export function unlocksBetween(from, to) {
  const now = (x) => x.level > from && x.level <= to;
  return [
    ...LOOKS.filter(now).map((x) => ({ kind: 'look', ...x })),
    ...AVATARS.filter(now).map((x) => ({ kind: 'avatar', ...x })),
  ];
}

const label = (u) => (u.kind === 'look' ? `the ${u.name} theme` : u.name === 'Headphones' ? 'headphones for your avatar' : `the ${u.name.toLowerCase()}`);

/** "Unlocks the Ocean theme.", or '' when a level unlocks nothing. */
export function unlockLine(level) {
  const list = unlocksBetween(level - 1, level).map(label);
  return list.length ? `Unlocks ${list.join(' and ')}.` : '';
}
