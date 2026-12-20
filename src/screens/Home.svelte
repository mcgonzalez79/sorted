<script>
  // Everything after logging in: loads the tasks once, keeps "today" current,
  // and shows the tab that's picked in the tab bar.
  import { onMount } from 'svelte';
  import TabBar from '../components/TabBar.svelte';
  import Toast from '../components/Toast.svelte';
  import Tasks from './Tasks.svelte';
  import Planner from './Planner.svelte';
  import { isoDay } from '../lib/dates.js';
  import { nav } from '../lib/tab.svelte.js';
  import { hideToast } from '../lib/toast.svelte.js';
  import { loadTasks, clearTasks } from '../lib/tasks.svelte.js';

  let today = $state(isoDay());

  onMount(() => {
    loadTasks(today);
    // Coming back to the app (or past midnight): refresh "today" and the list.
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      today = isoDay();
      loadTasks(today);
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      hideToast();
      clearTasks();
    };
  });
</script>

{#if nav.tab === 'planner'}
  <Planner {today} />
{:else}
  <Tasks {today} />
{/if}

<Toast {today} />
<TabBar />
