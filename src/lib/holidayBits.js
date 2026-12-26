// The small shapes that fall on a holiday (in place of plain confetti): on Today's progress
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

export const bitsFor = (holiday) => HOLIDAY_BITS[holiday?.key] || null;
