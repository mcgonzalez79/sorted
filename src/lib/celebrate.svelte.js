// What happens when something gets ticked, the same on every tab (milestone 7): a small burst
// of confetti and a sound right away, then the XP it earned once it's saved. Finishing the
// whole day, reaching a new level or earning a badge opens the big celebration.
import { loadBadges } from './badges.svelte.js';
import { habitsOn } from './habits.js';
import { cheer, levelInfo } from './levels.js';
import { rewardsOf, unlocksBetween } from './looks.js';
import { profile } from './profile.svelte.js';
import { playFanfare, playTick } from './sound.svelte.js';
import { tasks, isCheckedToday, toggleDone } from './tasks.svelte.js';
import { showToast } from './toast.svelte.js';
import { todayProgress, todayTasks } from './today.js';
import { loadXp, xp } from './xp.svelte.js';

// burst: a counter that goes up for each small burst
// party: the big celebration on screen, or null: { day, total, newLevel, bonus, badges, unlocks }
export const celebration = $state({ burst: 0, party: null });

const isDone = (t) => (t.is_habit ? isCheckedToday(t) : !!t.done_at);
const progress = (today) => todayProgress(todayTasks(tasks.items, today), habitsOn(tasks.items, today), tasks.checkedToday);

// The big "All sorted" shows once a day; ticking something again later just gets the burst.
const partyKey = () => `sorted.partied.${profile.id}`;
let partied = '';

function firstPartyOn(today) {
  const mark = `${profile.id} ${today}`;
  let first = partied !== mark;
  partied = mark;
  try {
    first &&= localStorage.getItem(partyKey()) !== today;
    localStorage.setItem(partyKey(), today);
  } catch {
    /* private mode: remembered until the app closes */
  }
  return first;
}

/** Tick or untick a task or habit. */
export async function toggleTask(task, today) {
  const finishing = !isDone(task);
  const leftBefore = progress(today).left;
  const { loaded, best } = xp;
  const hadBonus = xp.bonusDay === today;
  if (finishing) {
    celebration.burst++;
    playTick();
  }
  const saved = await toggleDone(task, today);
  if (!saved) return;
  const now = progress(today);
  const daySorted = finishing && leftBefore > 0 && now.left === 0;
  const [gained, newBadges] = await Promise.all([loadXp(profile.id, today), loadBadges()]);
  if (!finishing) return;

  const level = levelInfo(xp.total).level;
  const bestLevel = levelInfo(best).level;
  const newLevel = loaded && level > bestLevel ? level : null;
  const bonus = xp.bonusDay === today;
  const day = daySorted && firstPartyOn(today);
  if (day || newLevel || newBadges.length) {
    playFanfare();
    celebration.party = {
      day,
      total: now.total,
      newLevel,
      bonus,
      badges: newBadges,
      unlocks: [...rewardsOf(newBadges.map((b) => b.key)), ...(newLevel ? unlocksBetween(bestLevel, newLevel) : [])],
    };
  } else {
    showToast({ text: cheer(gained, bonus && !hadBonus) }, 1800);
  }
}

export function clearCelebration() {
  celebration.party = null;
}
