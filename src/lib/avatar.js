// The avatar maker (milestone 8): what an avatar is made of, and which level or
// badge unlocks each part.
// The drawings are in Avatar.svelte. An avatar is saved in profiles.avatar as one short line,
// like "person|3|curly|1|4|cap|shades" (see pack), so a new part needs no SQL, but keys must stay
// short: the column takes 40 characters. Pure, so it can be unit tested.
export const BASES = [
  { key: 'letter', name: 'My letter', level: 1 },
  { key: 'person', name: 'Person', level: 1 },
  { key: 'cat', name: 'Cat', level: 1 },
  { key: 'panda', name: 'Panda', level: 1 },
  { key: 'fox', name: 'Fox', level: 3 },
  { key: 'robot', name: 'Robot', level: 5 },
  { key: 'alien', name: 'Alien', level: 7 },
  { key: 'dragon', name: 'Dragon', level: 9 },
  { key: 'bird', name: 'Bird', badge: 'early-3' },
  { key: 'frog', name: 'Frog', badge: 'tasks-1' },
  { key: 'shark', name: 'Shark', badge: 'busy-5' },
  { key: 'unicorn', name: 'Unicorn', badge: 'fun-10' },
  { key: 'trex', name: 'T. rex', badge: 'tasks-50' },
  { key: 'lion', name: 'Lion', badge: 'early-10' },
  { key: 'owl', name: 'Owl', badge: 'school-50' },
  { key: 'ninja', name: 'Ninja', badge: 'tasks-250' },
  { key: 'astro', name: 'Astronaut', badge: 'level-10' },
];

export const HAIRS = [
  { key: 'short', name: 'Short', level: 1 },
  { key: 'buzz', name: 'Buzz', level: 1 },
  { key: 'swoop', name: 'Swoop', level: 1 },
  { key: 'spiky', name: 'Spiky', level: 1 },
  { key: 'curly', name: 'Curly', level: 1 },
  { key: 'afro', name: 'Afro', level: 1 },
  { key: 'long', name: 'Long', level: 1 },
  { key: 'bun', name: 'Bun', level: 1 },
  { key: 'braids', name: 'Braids', level: 1 },
  { key: 'none', name: 'None', level: 1 },
];

export const HATS = [
  { key: 'none', name: 'None', level: 1 },
  { key: 'cap', name: 'Cap', level: 1 },
  { key: 'beanie', name: 'Beanie', badge: 'tasks-10' },
  { key: 'band', name: 'Ninja band', badge: 'habits-7' },
  { key: 'phones', name: 'Headphones', level: 5 },
  { key: 'wizard', name: 'Wizard hat', level: 9 },
  { key: 'grad', name: 'Grad cap', badge: 'school-10' },
  { key: 'halo', name: 'Halo', badge: 'sweep-7' },
  { key: 'flame', name: 'Flames', badge: 'habits-30' },
  { key: 'crown', name: 'Crown', badge: 'tasks-100' },
  { key: 'helmet', name: 'Hard hat', badge: 'home-50' },
  { key: 'laurel', name: 'Laurels', badge: 'habits-100' },
];

export const GLASSES = [
  { key: 'none', name: 'None', level: 1 },
  { key: 'round', name: 'Glasses', level: 1 },
  { key: 'shades', name: 'Shades', level: 3 },
  { key: 'visor', name: 'Gamer visor', level: 7 },
  { key: 'stars', name: 'Star shades', level: 9 },
  { key: 'gold', name: 'Gold shades', badge: 'sweep-30' },
];

// Colors are saved by their place in these lists, so only ever add to the end
export const SKINS = ['#ffe0c7', '#f7c9a0', '#e3a877', '#c08352', '#8f5a35', '#5e3a24'];
export const HAIR_COLORS = ['#1f1a1c', '#4a2c1d', '#8a5230', '#c0512c', '#edc164', '#9b9aa8', '#3d74e0', '#ff6fb0', '#3fae6a', '#8a5cf6'];
// null = the usual color of the spot it's in
export const BACKS = [null, '#ffb3c7', '#a8c8ff', '#c9b6ff', '#a6ebc9', '#ffc6a5', '#50546e', '#2456c4', '#c2303f', '#157a4a'];
const DARK_BACKS = [6, 7, 8, 9];

export const PARTS = { base: BASES, hair: HAIRS, hat: HATS, eyes: GLASSES };
const COLORS = { skin: SKINS, dye: HAIR_COLORS, back: BACKS };

export const PLAIN = { base: 'letter', skin: 1, hair: 'short', dye: 1, back: 0, hat: 'none', eyes: 'none' };
const ORDER = ['base', 'skin', 'hair', 'dye', 'back', 'hat', 'eyes'];

/** Can this part be worn, at this level and with these badges (badge key -> when it was earned)? */
export const isUnlocked = (x, level, earned) => (x.badge ? !!earned[x.badge] : x.level <= level);

export const pack = (a) => ORDER.map((k) => a[k]).join('|');

/** Read a saved avatar. Anything missing or unknown becomes the plain one's. */
export function unpack(line) {
  const bits = String(line ?? '').split('|');
  const a = { ...PLAIN };
  if (bits.length !== ORDER.length) return a;
  ORDER.forEach((k, i) => {
    if (PARTS[k]) {
      if (PARTS[k].some((x) => x.key === bits[i])) a[k] = bits[i];
    } else if (COLORS[k][bits[i]] !== undefined) a[k] = Number(bits[i]);
  });
  return a;
}

/** Change parts of an avatar. A letter only has room for a hat or glasses, so the newest stays. */
export function dress(avatar, change) {
  const a = { ...avatar, ...change };
  if (a.base === 'letter' && a.hat !== 'none' && a.eyes !== 'none') {
    if ('eyes' in change && change.eyes !== 'none') a.hat = 'none';
    else a.eyes = 'none';
  }
  return a;
}

/** Can this character's skin tone be picked? */
export const hasSkin = (a) => ['person', 'ninja', 'astro'].includes(a.base);

/** Is the background dark, so a letter on it should be white? */
export const isDarkBack = (a) => DARK_BACKS.includes(a.back);
