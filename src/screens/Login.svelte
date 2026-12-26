<script>
  import Logo from '../components/Logo.svelte';
  import { logIn } from '../lib/auth.svelte.js';

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let busy = $state(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    error = '';
    if (!email.trim() || !password) {
      error = 'Enter your email and password.';
      return;
    }
    busy = true;
    error = (await logIn(email, password)) || '';
    busy = false;
  }
</script>

<main class="login">
  <div class="blobs" aria-hidden="true">
    <span class="b pink"></span>
    <span class="b blue"></span>
    <span class="b butter"></span>
    <span class="b mint"></span>
  </div>

  <form class="form" onsubmit={submit} novalidate>
    <Logo size={52} />

    <div class="intro">
      <h1>Welcome back.</h1>
      <p>Log in to get your day sorted.</p>
    </div>

    <label class="label" for="email">Email</label>
    <input
      id="email"
      class="field"
      type="email"
      autocomplete="username"
      inputmode="email"
      autocapitalize="none"
      spellcheck="false"
      bind:value={email}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? 'login-error' : undefined}
    />

    <label class="label" for="password">Password</label>
    <input
      id="password"
      class="field"
      type="password"
      autocomplete="current-password"
      bind:value={password}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? 'login-error' : undefined}
    />

    {#if error}
      <p id="login-error" class="error" role="alert">{error}</p>
    {/if}

    <button class="btn" type="submit" disabled={busy}>
      {busy ? 'Logging in…' : 'Log in'}
    </button>

    <p class="hint">No account yet? Ask a parent to set one up.</p>
  </form>
</main>

<style>
  .login {
    position: relative;
    min-height: 100dvh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 0 24px calc(48px + env(safe-area-inset-bottom));
  }

  .blobs {
    position: absolute;
    right: -40px;
    top: -30px;
    width: 220px;
    height: 240px;
  }
  .b {
    position: absolute;
    border-radius: 22px;
  }
  .pink {
    left: 30px;
    top: 70px;
    width: 120px;
    height: 70px;
    background: var(--pink);
    transform: rotate(-12deg);
  }
  .blue {
    left: 90px;
    top: 120px;
    width: 110px;
    height: 70px;
    background: var(--blue);
    transform: rotate(8deg);
  }
  .butter {
    left: 60px;
    top: 175px;
    width: 100px;
    height: 60px;
    border-radius: 20px;
    background: var(--butter);
    transform: rotate(-4deg);
  }
  .mint {
    left: 150px;
    top: 60px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: var(--mint);
  }

  .form {
    position: relative;
    width: 100%;
    max-width: 420px;
    margin: 240px auto 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  /* Wider screens (tablets, computers): center the form instead of pinning it low */
  @media (min-width: 600px) and (min-height: 600px) {
    .login {
      justify-content: center;
      padding-top: 48px;
    }
    .form {
      margin-top: 0;
    }
  }

  /* A phone on its side: the shapes are out of the way, so the form starts at the top */
  @media (min-width: 600px) and (max-height: 599px) {
    .login {
      justify-content: flex-start;
      padding-bottom: calc(24px + env(safe-area-inset-bottom));
    }
    .form {
      margin-top: 24px;
    }
  }

  .intro h1 {
    margin: 6px 0 0;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .intro p {
    margin: 4px 0 0;
    font-size: 16px;
    font-weight: 500;
    color: var(--muted);
  }

  .label {
    margin-top: 8px;
  }
  .label + :global(.field) {
    margin-top: -8px;
  }
  .label:first-of-type {
    margin-top: 8px;
  }

  .btn {
    margin-top: 6px;
  }

  .error {
    margin: 0;
    padding: 12px 14px;
    border-radius: var(--radius);
    background: color-mix(in srgb, var(--pink) 35%, transparent);
    color: var(--ink);
    font-size: 14px;
    font-weight: 600;
  }

  .hint {
    margin: 0;
    text-align: center;
    font-size: 14px;
    font-weight: 500;
    color: var(--muted);
  }
</style>
