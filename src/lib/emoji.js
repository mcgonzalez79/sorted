// Emoji picker helpers (milestone 5): search and the recently used list.
// Pure functions so they can be unit tested; the emoji list itself lives in
// emoji-data.json (built by scripts/make-emoji.mjs) and is loaded only when the picker opens.

export const RECENT_KEY = 'sorted.recentEmoji';
export const RECENT_MAX = 24;

/** Emoji shown in the sheet before a kid has used any (also fills the row up to 8). */
export const STARTER = ['📚', '✏️', '🎨', '⚽', '🎮', '🧹', '🐶', '⭐'];

/** Lazy-load the full emoji list. */
export const loadEmojiData = () => import('./emoji-data.json').then((m) => m.default);

/**
 * Find emoji by name or tag. Every word typed has to match the start of a word
 * in the emoji's name or tags ("hap fa" finds "happy face" and friends).
 * Emoji whose name starts with the search come first.
 */
export function searchEmoji(list, query, limit = 120) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits = [];
  for (const e of list) {
    const words = ` ${e[2]}`;
    if (terms.every((t) => words.includes(` ${t}`))) hits.push(e);
  }
  const first = terms[0];
  const score = (e) => (e[1].toLowerCase().startsWith(first) ? 0 : 1);
  return hits.sort((a, b) => score(a) - score(b)).slice(0, limit);
}

/** Put `emoji` at the front of the recent list (no repeats, at most RECENT_MAX). */
export function pushRecent(recent, emoji) {
  if (!emoji) return recent;
  return [emoji, ...recent.filter((e) => e !== emoji)].slice(0, RECENT_MAX);
}

/** The quick row in the sheet: the chosen emoji, then recents, then starters, 8 in all. */
export function quickRow(recent, chosen, size = 8) {
  const row = [];
  for (const e of [chosen, ...recent, ...STARTER]) {
    if (e && !row.includes(e)) row.push(e);
    if (row.length === size) break;
  }
  return row;
}

export function readRecent(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((e) => typeof e === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

export function saveRecent(list, storage = globalThis.localStorage) {
  try {
    storage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* private mode: just don't remember */
  }
}
