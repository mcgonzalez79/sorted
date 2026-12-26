<script>
  import { tick } from 'svelte';
  // Profile sheet (milestone 4.5), opened from the header button on every screen:
  // who's logged in, light/dark/match-device theme and sounds (saved on this phone), About (with a
  // Refresh app button), Log out.
  import Avatar from './Avatar.svelte';
  import Logo from './Logo.svelte';
  import { logOut } from '../lib/auth.svelte.js';
  import { profile, initialOf, saveName } from '../lib/profile.svelte.js';
  import { NAME_MAX } from '../lib/names.js';
  import { theme, setTheme, nextHolidayPreview } from '../lib/theme.svelte.js';
  import { showToast } from '../lib/toast.svelte.js';
  import { sound, setSound } from '../lib/sound.svelte.js';
  import { fromIso } from '../lib/dates.js';
  import { refreshApp } from '../lib/refresh.js';

  const THEMES = [
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
    { key: 'system', label: 'Match device' },
  ];
  const version = __APP_VERSION__;
  const built = fromIso(__BUILD_DATE__).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  let dialog;
  let leaving = $state(false);
  let refreshing = $state(false);
  let editing = $state(false); // changing the display name
  let draft = $state('');
  let nameError = $state('');
  let savingName = $state(false);
  let nameInput = $state();

  async function startEdit() {
    draft = profile.name;
    nameError = '';
    editing = true;
    await tick();
    nameInput?.focus();
    nameInput?.select();
  }

  async function submitName(e) {
    e.preventDefault();
    savingName = true;
    nameError = await saveName(draft);
    savingName = false;
    if (!nameError) editing = false;
  }

  $effect(() => {
    if (profile.sheetOpen && !dialog.open) dialog.showModal();
    if (!profile.sheetOpen && dialog.open) dialog.close();
  });

  // Hidden on purpose: tapping the version five times shows the holiday look early, so
  // it can be checked without spoiling the surprise. After that, one tap shows the next one. It ends when the app reloads.
  let versionTaps = 0;
  function tapVersion() {
    if (++versionTaps < 5 && !theme.previewing) return;
    close();
    const shown = nextHolidayPreview();
    showToast({ text: shown ? `${shown.name.toUpperCase()} PREVIEW` : 'PREVIEW OFF' }, 2000);
  }

  const close = () => {
    versionTaps = 0;
    profile.sheetOpen = false;
    editing = false;
  };
  const backdrop = (e) => e.target === dialog && close();

  async function out() {
    leaving = true;
    close();
    await logOut();
    leaving = false;
  }
</script>

<dialog bind:this={dialog} aria-labelledby="profile-title" onclose={close} onclick={backdrop}>
  <div class="sheet">
    <div class="grip" aria-hidden="true"></div>
    <div class="head">
      <h2 id="profile-title">Profile</h2>
      <button type="button" class="icon-btn" aria-label="Close" onclick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>

    {#if editing}
      <form class="who" onsubmit={submitName} novalidate>
        <span class="avatar" aria-hidden="true"><Avatar initial={initialOf(draft || profile.name)} avatar={profile.avatar} /></span>
        <div class="who-text grow">
          <label class="label mono" for="display-name">WHAT SHOULD WE CALL YOU?</label>
          <input
            id="display-name"
            class="name-field"
            bind:this={nameInput}
            bind:value={draft}
            maxlength={NAME_MAX}
            autocomplete="nickname"
            autocapitalize="words"
            enterkeyhint="done"
            aria-invalid={nameError ? 'true' : undefined}
            aria-describedby={nameError ? 'display-name-error' : undefined}
          />
          {#if nameError}<p id="display-name-error" class="name-error" role="alert">{nameError}</p>{/if}
          <div class="name-actions">
            <button type="submit" class="small solid" disabled={savingName}>{savingName ? 'Saving…' : 'Save'}</button>
            <button type="button" class="small" onclick={() => (editing = false)}>Cancel</button>
          </div>
        </div>
      </form>
    {:else}
      <div class="who">
        <span class="avatar" aria-hidden="true"><Avatar initial={initialOf(profile.name)} avatar={profile.avatar} /></span>
        <div class="who-text grow">
          <p class="name">{profile.name || 'You'}</p>
          {#if profile.email}<p class="email mono">{profile.email}</p>{/if}
          <div class="name-actions"><button type="button" class="small" onclick={startEdit}>Edit display name</button></div>
        </div>
      </div>
    {/if}

    <fieldset>
      <legend class="label mono">LIGHT OR DARK</legend>
      <div class="seg" role="radiogroup" aria-label="Light or dark">
        {#each THEMES as t (t.key)}
          <label class:on={theme.choice === t.key}>
            <input type="radio" name="theme" value={t.key} checked={theme.choice === t.key} onchange={() => setTheme(t.key)} />
            {t.label}
          </label>
        {/each}
      </div>
      <p class="note">Saved on this phone. Color themes are on the Me tab.</p>
    </fieldset>

    <fieldset>
      <legend class="label mono">SOUNDS</legend>
      <div class="seg two" role="radiogroup" aria-label="Sounds">
        {#each [true, false] as on (on)}
          <label class:on={sound.on === on}>
            <input type="radio" name="sound" checked={sound.on === on} onchange={() => setSound(on)} />
            {on ? 'On' : 'Off'}
          </label>
        {/each}
      </div>
      <p class="note">Plays when you finish something.</p>
    </fieldset>

    <section class="about" aria-labelledby="about-title">
      <h3 id="about-title" class="label mono">ABOUT</h3>
      <div class="about-card">
        <Logo size={30} />
        <p class="tagline">Your tasks, plans and habits, all in one place.</p>
        <button type="button" class="meta mono" onclick={tapVersion}>VERSION {version} · BUILT {built.toUpperCase()}</button>
        <button
          type="button"
          class="refresh"
          disabled={refreshing}
          onclick={() => ((refreshing = true), refreshApp())}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class:spin={refreshing}><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" /></svg>
          {refreshing ? 'Checking for updates…' : 'Refresh app'}
        </button>
      </div>
    </section>

    <button type="button" class="logout" disabled={leaving} onclick={out}>Log out</button>
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 520px;
    max-height: calc(100dvh - 24px);
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 30px 30px 0 0;
    background: var(--card);
    color: var(--ink);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: rgba(18, 18, 24, 0.38);
  }
  dialog[open] {
    animation: up 0.22s ease-out;
  }
  @keyframes up {
    from {
      transform: translateY(40px);
      opacity: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }
  .sheet {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 12px 20px calc(24px + env(safe-area-inset-bottom));
  }
  .grip {
    align-self: center;
    width: 44px;
    height: 5px;
    border-radius: 999px;
    background: var(--line);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h2 {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .icon-btn {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    border: 0;
    background: var(--bg);
    color: var(--ink);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .icon-btn svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border-radius: 22px;
    background: var(--butter);
    color: var(--on-pastel);
  }
  .avatar {
    flex: none;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--on-pastel);
    color: var(--butter);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    font-weight: 700;
  }
  .who-text {
    min-width: 0;
  }
  .grow {
    flex: 1;
  }
  .who .label {
    color: var(--on-pastel);
    opacity: 0.75;
    display: block;
    margin-bottom: 6px;
  }
  .name-field {
    width: 100%;
    height: 48px;
    border-radius: 14px;
    border: 2px solid var(--on-pastel);
    background: #fff;
    color: var(--on-pastel);
    padding: 0 12px;
    font-size: 18px;
    font-weight: 700;
    outline: none;
  }
  .name-error {
    margin: 6px 0 0;
    font-size: 14px;
    font-weight: 600;
  }
  .name-actions {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }
  .small {
    flex: none;
    min-height: 48px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1.5px solid var(--on-pastel);
    background: transparent;
    color: var(--on-pastel);
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }
  .small.solid {
    background: var(--on-pastel);
    color: var(--butter);
  }
  .name {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .email {
    margin: 2px 0 0;
    font-size: 12px;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  .label {
    margin: 0 0 8px;
    padding: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--muted);
  }
  .seg {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    border-radius: 16px;
    background: var(--bg);
  }
  .seg.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .seg label {
    min-height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
    position: relative;
  }
  .seg label.on {
    background: var(--lavender);
    color: var(--on-pastel);
  }
  .seg label:has(input:focus-visible) {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  .seg input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    margin: 0;
  }
  .note {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--muted);
  }
  .about h3 {
    margin-bottom: 8px;
  }
  .about-card {
    padding: 16px;
    border-radius: 18px;
    border: 1.5px dashed var(--dash);
  }
  .tagline {
    margin: 10px 0 0;
    font-size: 15px;
    font-weight: 500;
  }
  .meta {
    display: block;
    margin: 8px 0 0;
    padding: 0;
    border: 0;
    background: none;
    touch-action: manipulation; /* quick taps shouldn't zoom */
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--muted);
  }
  .refresh {
    margin-top: 14px;
    min-height: 44px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: var(--card);
    color: var(--ink);
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  .refresh:disabled {
    cursor: progress;
    color: var(--muted);
  }
  .refresh svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .refresh svg.spin {
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .refresh svg.spin {
      animation: none;
    }
  }
  .logout {
    min-height: 52px;
    border-radius: 16px;
    border: 1.5px solid var(--line);
    background: transparent;
    color: var(--danger);
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }
</style>
