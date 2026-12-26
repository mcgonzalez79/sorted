// The small shapes that fall on a holiday or with a color theme (in place of plain confetti): on Today's progress
// card, in the full-screen celebration and in the burst when something is ticked.
// Paths are drawn around 0,0 and are about 12 units across.
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const HEART = 'M0 5.5C-8.5 -0.5 -5.5 -6 0 -2.5C5.5 -6 8.5 -0.5 0 5.5Z';
const SHAMROCK = `${dot(0, -3, 2.8)}${dot(-3, 1, 2.8)}${dot(3, 1, 2.8)}M-0.7 0h1.4l1 6.5h-2z`;
const FLOWER = [0, 1, 2, 3, 4]
  .map((i) => dot(+(3 * Math.sin(i * 1.2566)).toFixed(2), +(-3 * Math.cos(i * 1.2566)).toFixed(2), 2.3))
  .join('');
const STAR = 'M0 -6L1.6 -2.1L5.7 -1.9L2.5 0.8L3.5 4.9L0 2.6L-3.5 4.9L-2.5 0.8L-5.7 -1.9L-1.6 -2.1Z';
const BAT =
  'M0 -1.5L1.2 -3.5L2 -1.7C3.5 -4 6.5 -4 8.5 -2.5C7 -1.8 6.4 0 6.5 1.8C5 0.7 3.4 1.2 2.8 2.8C2 2 0.8 2.4 0 4C-0.8 2.4 -2 2 -2.8 2.8C-3.4 1.2 -5 0.7 -6.5 1.8C-6.4 0 -7 -1.8 -8.5 -2.5C-6.5 -4 -3.5 -4 -2 -1.7L-1.2 -3.5Z';
const LEAF = 'M0 -6.5C4.5 -3.5 4.5 1.5 0.6 4V7.5H-0.6V4C-4.5 1.5 -4.5 -3.5 0 -6.5Z';

// rises: the shapes float up instead of falling
export const HOLIDAY_BITS = {
  valentines: { path: HEART, colors: ['#ffb3c7', '#ffffff', '#ff7aa2', '#ffd0dc'], rises: true },
  stpatricks: { path: SHAMROCK, colors: ['#8fd694', '#ffd36b', '#c4ecb0', '#5fbf72'] },
  cinco: { path: FLOWER, colors: ['#ff8fb1', '#ffd36b', '#8fe0e3', '#ffb366', '#c9b6ff'] },
  july4: { path: STAR, colors: ['#ffffff', '#ff8a94', '#a8c8ff'] },
  halloween: { path: BAT, colors: ['#ffab4a', '#c9a6ff', '#ff8a3c'], rises: true },
  thanksgiving: { path: LEAF, colors: ['#ffc073', '#f08a4b', '#e8c45a', '#d9643a'] },
};

const BUBBLES = `${dot(-1, 1, 4.5)}${dot(4.8, -4.2, 2)}`;
const SUN = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 4 : 6.5;
  return `${i ? 'L' : 'M'}${(r * Math.sin((i * Math.PI) / 8)).toFixed(1)} ${(-r * Math.cos((i * Math.PI) / 8)).toFixed(1)}`;
}).join('') + 'Z';

// The same for the color themes unlocked by level (lib/looks.js)
export const LOOK_BITS = {
  ocean: { path: BUBBLES, colors: ['#4bb4d8', '#86dbf4', '#5fd3c0', '#ff9f7d'], rises: true },
  sunset: { path: SUN, colors: ['#ffb347', '#ff7b54', '#c26bd6', '#ff8fa3'] },
  forest: { path: LEAF, colors: ['#4fa564', '#8cc152', '#e8a33c', '#2f8f57'] },
  bubblegum: { path: HEART, colors: ['#ff5fb4', '#a77bff', '#5cc8ff', '#ffc93d'], rises: true },
  arcade: { path: 'M-2 -6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z', colors: ['#8bc220', '#8a5cf6', '#4cc3ff', '#ff5d6c', '#ffc93d'] },
  dino: { path: 'M-4 5Q-5 0 -2 -1L-6 -4L-4 -6L-1 -3L-1 -7H1L1 -3L4 -6L6 -4L2 -1Q5 0 4 5Q0 8 -4 5Z', colors: ['#4f9d58', '#c98f4e', '#ff6b35', '#e8b24a'] },
  speedway: { path: 'M2 -7L-5 1H-1L-2 7L5 -1H1Z', colors: ['#ff4a4f', '#ffc93d', '#8a90a0', '#ff7a2f'] },
  soccer: { path: 'M0 -7L6.7 -2.2L4.1 5.7H-4.1L-6.7 -2.2Z', colors: ['#2f9e4f', '#e0303a', '#ffd23f', '#4cc3ff'] },
  gameday: { path: 'M-5 -6L7 0L-5 6Z', colors: ['#f58a33', '#3d74e0', '#ffc93d', '#4fa84f'] },
  galaxy: { path: STAR, colors: ['#ffd23f', '#b79cff', '#ff9ed8', '#7ce8d0'] },
};

/** The shapes to use now, or null for plain confetti. `drawn` is theme.drawn. */
export const bitsFor = (holiday, drawn = null) => (holiday ? HOLIDAY_BITS[holiday.key] : LOOK_BITS[drawn]) || null;
