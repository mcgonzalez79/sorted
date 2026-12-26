import { badgeOf } from './badges.js';
import { supabase } from './supabase.js';

// The signed-in person's badges, read from the database, which is the only one that can award them.
// - earned: badge key -> when it was earned; progress: badge key -> { have, need }
// - loaded turns true after the first good read (it stays false until SQL 0005 has been run)
export const badges = $state({ earned: {}, progress: {}, loaded: false });

let reads = 0; // only the newest read counts (an older answer can arrive late)

/** Read the badges. Returns the ones that are new since the last read. */
export async function loadBadges() {
  const mine = ++reads;
  const [earned, progress] = await Promise.all([
    supabase.from('badges').select('badge_key, earned_at'),
    supabase.from('badge_progress').select('badge_key, have, need'),
  ]);
  if (mine !== reads) return [];
  const error = earned.error || progress.error;
  if (error) {
    console.error(error);
    return [];
  }
  const fresh = badges.loaded ? earned.data.filter((b) => !badges.earned[b.badge_key]).map((b) => badgeOf(b.badge_key)).filter(Boolean) : [];
  badges.earned = Object.fromEntries(earned.data.map((b) => [b.badge_key, b.earned_at]));
  badges.progress = Object.fromEntries(progress.data.map((b) => [b.badge_key, { have: b.have, need: b.need }]));
  badges.loaded = true;
  return fresh;
}

export function clearBadges() {
  reads++;
  badges.earned = {};
  badges.progress = {};
  badges.loaded = false;
}
