<script>
  import { auth } from './lib/auth.svelte.js';
  import Login from './screens/Login.svelte';
  import Home from './screens/Home.svelte';
</script>

{#if !auth.ready}
  <div class="splash" aria-busy="true" aria-label="Loading Sorted"></div>
{:else if auth.session}
  {#key auth.session.user.id}
    <Home />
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
