<script>
  import { auth } from './lib/auth.svelte.js';
  import Login from './screens/Login.svelte';
  import Tasks from './screens/Tasks.svelte';
</script>

{#if !auth.ready}
  <div class="splash" aria-busy="true" aria-label="Loading Sorted"></div>
{:else if auth.session}
  {#key auth.session.user.id}
    <Tasks />
  {/key}
{:else}
  <Login />
{/if}

<style>
  .splash {
    min-height: 100dvh;
    background: var(--bg);
  }
</style>
