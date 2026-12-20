<script>
  // Placeholder home screen shown after logging in. The real Today screen and
  // tab bar arrive in milestone 5; this just proves login and sessions work.
  import Logo from '../components/Logo.svelte';
  import { auth, logOut } from '../lib/auth.svelte.js';
  import { supabase } from '../lib/supabase.js';

  let name = $state('');

  $effect(() => {
    const id = auth.session?.user.id;
    if (!id) return;
    supabase
      .from('profiles')
      .select('display_name')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        name = data?.display_name || '';
      });
  });

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  })();
</script>

<main class="home">
  <header>
    <Logo size={28} />
  </header>

  <section class="hello">
    <p class="label">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
    <h1>{greeting}{name ? `, ${name}` : ''}.</h1>
    <p class="sub">You're logged in. Your Today screen is on its way.</p>
  </section>

  <div class="card soon">
    <span class="tag">COMING NEXT</span>
    <p>Tasks, Planner, Habits and Me show up here as each part of Sorted gets built.</p>
  </div>

  <button class="btn btn-ghost" type="button" onclick={logOut}>Log out</button>
</main>

<style>
  .home {
    max-width: 520px;
    margin: 0 auto;
    min-height: 100dvh;
    padding: calc(20px + env(safe-area-inset-top)) 24px calc(32px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .hello h1 {
    margin: 6px 0 0;
    font-size: 32px;
    letter-spacing: -0.02em;
    line-height: 1.1;
    color: var(--headline);
  }
  .sub {
    margin: 6px 0 0;
    color: var(--muted);
    font-weight: 500;
  }
  .soon {
    padding: 20px;
  }
  .soon p {
    margin: 10px 0 0;
    font-weight: 500;
  }
  .tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--lavender);
    color: var(--on-pastel);
    font: 700 11px var(--font-mono);
    letter-spacing: 0.02em;
  }
  .btn-ghost {
    margin-top: auto;
  }
</style>
