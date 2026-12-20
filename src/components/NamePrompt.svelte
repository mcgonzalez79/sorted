<script>
  // First-time "What should we call you?" card (milestone 5.5). Shows once per phone while
  // the display name is still the one made from the email. It can be changed later in the
  // profile sheet.
  import Shapes from './Shapes.svelte';
  import { profile, saveName, markNameAsked } from '../lib/profile.svelte.js';
  import { NAME_MAX } from '../lib/names.js';

  let dialog;
  let input;
  let name = $state('');
  let error = $state('');
  let saving = $state(false);

  $effect(() => {
    if (profile.askName && !dialog.open) {
      name = '';
      error = '';
      dialog.showModal();
      input.focus();
    }
    if (!profile.askName && dialog.open) dialog.close();
  });

  async function save(e) {
    e.preventDefault();
    saving = true;
    error = await saveName(name);
    saving = false;
    if (!error) markNameAsked();
  }

  // Closing it any other way (Escape, Later) counts as asked: the profile sheet can change it.
  const later = () => markNameAsked();
</script>

<dialog bind:this={dialog} aria-labelledby="name-title" onclose={later}>
  <form class="card" onsubmit={save} novalidate>
    <Shapes tab="me" />
    <h2 id="name-title">What should we call you?</h2>
    <p class="line">This is the name Sorted greets you with. You can change it any time from your profile.</p>

    <label class="sr-only" for="first-name">Your name</label>
    <input
      id="first-name"
      class="field"
      bind:this={input}
      bind:value={name}
      maxlength={NAME_MAX}
      placeholder={profile.name}
      autocomplete="nickname"
      autocapitalize="words"
      enterkeyhint="done"
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? 'name-error' : undefined}
    />
    {#if error}<p id="name-error" class="error" role="alert">{error}</p>{/if}

    <button class="btn save" type="submit" disabled={saving}>{saving ? 'Saving…' : 'That’s me'}</button>
    <button class="btn btn-ghost later" type="button" onclick={() => dialog.close()}>Keep “{profile.name}” for now</button>
  </form>
</dialog>

<style>
  dialog {
    width: calc(100% - 32px);
    max-width: 420px;
    padding: 0;
    border: 0;
    border-radius: 28px;
    background: var(--card);
    color: var(--ink);
  }
  dialog::backdrop {
    background: rgba(18, 18, 24, 0.45);
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px 20px 20px;
    text-align: center;
  }
  h2 {
    margin: 6px 0 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .line {
    margin: 0;
    font-size: 15px;
    color: var(--muted);
    max-width: 32ch;
  }
  .field {
    margin-top: 4px;
    text-align: center;
    font-size: 18px;
    font-weight: 600;
    background: var(--bg);
  }
  .error {
    margin: 0;
    color: var(--danger);
    font-size: 14px;
    font-weight: 600;
  }
  .save {
    background: var(--butter);
    color: var(--on-pastel);
  }
  .later {
    min-height: 48px;
    font-size: 15px;
    font-weight: 600;
    color: var(--muted);
  }
</style>
