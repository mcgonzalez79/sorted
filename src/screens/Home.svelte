<script>
  // Everything after logging in: loads the tasks once, keeps "today" current,
  // and shows the tab that's picked in the tab bar.
  import { onMount } from 'svelte';
  import TabBar from '../components/TabBar.svelte';
  import Toast from '../components/Toast.svelte';
  import ProfileSheet from '../components/ProfileSheet.svelte';
  import NamePrompt from '../components/NamePrompt.svelte';
  import Burst from '../components/Burst.svelte';
  import Celebration from '../components/Celebration.svelte';
  import { auth } from '../lib/auth.svelte.js';
  import { loadProfile, clearProfile } from '../lib/profile.svelte.js';
  import Tasks from './Tasks.svelte';
  import Planner from './Planner.svelte';
  import Habits from './Habits.svelte';
  import Today from './Today.svelte';
  import Me from './Me.svelte';
  import { msUntilMidnight } from '../lib/habits.js';
  import { isoDay } from '../lib/dates.js';
  import { nav } from '../lib/tab.svelte.js';
  import { hideToast } from '../lib/toast.svelte.js';
  import { loadTasks, startNewDay, clearTasks } from '../lib/tasks.svelte.js';
  import { loadBadges, clearBadges } from '../lib/badges.svelte.js';
  import { loadXp, clearXp } from '../lib/xp.svelte.js';
  import { clearCelebration } from '../lib/celebrate.svelte.js';
  import { setThemeDay } from '../lib/theme.svelte.js';
  import { checkForUpdate, watchForUpdates } from '../lib/refresh.js';

  let today = $state(isoDay());

  const refreshXp = () => {
    loadXp(auth.session.user.id, today);
    loadBadges();
  };

  // Daily reset: at local midnight "today" moves on, so every-day ticks start fresh
  // (they're stored per day in habit_checks; nothing is deleted).
  function rollIfNewDay() {
    const now = isoDay();
    if (now === today) return false;
    today = now;
    startNewDay(today);
    refreshXp();
    setThemeDay(today); // holiday looks start and end with the day
    return true;
  }

  let midnight;
  function armMidnight() {
    clearTimeout(midnight);
    // A second past midnight, in case the timer fires a hair early.
    midnight = setTimeout(() => {
      rollIfNewDay();
      armMidnight();
    }, msUntilMidnight() + 1000);
  }

  onMount(() => {
    setThemeDay(today);
    loadTasks(today);
    loadProfile(auth.session.user);
    refreshXp();
    armMidnight();
    watchForUpdates();
    checkForUpdate();
    // Coming back to the app: the phone may have slept through midnight (timers pause
    // in the background), so check the day first, then refresh the list.
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      if (!rollIfNewDay()) {
        loadTasks(today);
        refreshXp();
      }
      armMidnight();
      checkForUpdate();
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearTimeout(midnight);
      document.removeEventListener('visibilitychange', wake);
      hideToast();
      clearTasks();
      clearXp();
      clearBadges();
      clearCelebration();
      clearProfile();
    };
  });
</script>

{#if nav.tab === 'tasks'}
  <Tasks {today} />
{:else if nav.tab === 'planner'}
  <Planner {today} />
{:else if nav.tab === 'habits'}
  <Habits {today} />
{:else if nav.tab === 'me'}
  <Me {today} />
{:else}
  <Today {today} />
{/if}

<Toast {today} />
<ProfileSheet />
<NamePrompt />
<Burst />
<Celebration {today} />
<TabBar />
