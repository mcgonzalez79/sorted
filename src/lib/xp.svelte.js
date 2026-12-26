import { supabase } from './supabase.js';

// The signed-in person's XP, read from the database, which is the only one that can give it.
// - total: all XP so far; loaded turns true after the first good read
// - best: the most it has been since opening the app, so unticking and ticking again
//   doesn't celebrate the same level twice
// - bonusDay: the day we know the all-habits bonus was earned on, or ''
export const xp = $state({ total: 0, best: 0, loaded: false, bonusDay: '' });

let reads = 0; // only the newest read counts (an older answer can arrive late)

/** Read the XP. Returns how much it went up since the last read (0 when unknown). */
export async function loadXp(userId, today) {
  const mine = ++reads;
  const [total, bonus] = await Promise.all([
    supabase.from('profiles').select('xp').eq('id', userId).maybeSingle(),
    supabase.from('xp_events').select('key').eq('key', `day:${today}`),
  ]);
  if (mine !== reads) return 0;
  const error = total.error || bonus.error;
  if (error || !total.data) {
    if (error) console.error(error);
    return 0;
  }
  const gained = xp.loaded ? total.data.xp - xp.total : 0;
  xp.total = total.data.xp;
  xp.best = Math.max(xp.best, xp.total);
  xp.bonusDay = bonus.data.length ? today : '';
  xp.loaded = true;
  return gained;
}

export function clearXp() {
  reads++;
  xp.total = 0;
  xp.best = 0;
  xp.loaded = false;
  xp.bonusDay = '';
}
