<script>
  // Bottom sheet for adding or editing a task (the "New task" sheet in the Style 1 design).
  import EmojiPicker from './EmojiPicker.svelte';
  import { CATEGORIES } from '../lib/categories.js';
  import { addDays, fromIso, shortDate, timeLabel } from '../lib/dates.js';
  import { DAY_NAMES, SCHOOL_DAYS, WEEK, cleanDays, repeatMode } from '../lib/habits.js';
  import { quickRow, readRecent, saveRecent, pushRecent } from '../lib/emoji.js';

  let { today, onSave, onDelete, onClose } = $props();

  let dialog;
  let titleInput;
  let dateInput;
  let editing = $state(null); // the task being edited, or null for a new one
  let title = $state('');
  let description = $state('');
  let due = $state(null);
  let time = $state(null); // "HH:MM" or null for any time
  let daily = $state(false); // "Repeats": a habit, which comes back on its days
  let repeat = $state('every'); // 'every', 'school' or 'pick'
  let days = $state([]); // the weekdays for 'pick', 0 = Sunday
  let category = $state(null);
  let emoji = $state(null);
  let saving = $state(false);
  let showError = $state(false);
  let recent = $state([]); // recently used emoji, newest first (kept on the phone)
  let picker;

  const tomorrow = $derived(addDays(today, 1));
  const picked = $derived(!daily && due && due !== today && due !== tomorrow);
  // The quick row: recent emoji first. It's worked out when the sheet opens (and when the
  // big picker returns one) so tapping an emoji in the row doesn't reshuffle it.
  let row = $state([]);
  const QUICK = 5; // five emoji plus "More" fit one line on a phone

  /** Open the sheet: pass a task to edit it, or starting values for a new one. */
  export function open(task = null, start = {}) {
    editing = task;
    const src = task || start;
    title = src.title || '';
    description = src.description || '';
    daily = !!src.is_habit;
    repeat = repeatMode(src.repeat_days);
    days = src.repeat_days ? [...src.repeat_days] : [];
    due = daily ? null : (src.due_date ?? null);
    time = due ? (src.due_time || '').slice(0, 5) || null : null;
    category = src.category ?? null;
    emoji = src.emoji ?? null;
    saving = false;
    showError = false;
    recent = readRecent();
    row = quickRow(recent, emoji, QUICK);
    dialog.showModal();
    // Focus the title for a new task; for an edit, leave the keyboard down until they tap.
    if (!task) titleInput.focus();
  }

  export function close() {
    if (dialog.open) dialog.close();
  }

  async function save(e) {
    e.preventDefault();
    if (!title.trim()) {
      showError = true;
      titleInput.focus();
      return;
    }
    saving = true;
    const dueDate = daily ? null : due;
    const repeatDays = !daily || repeat === 'every' ? null : cleanDays(repeat === 'school' ? SCHOOL_DAYS : days);
    const fields = { title, description, due_date: dueDate, due_time: dueDate ? time : null, is_habit: daily, repeat_days: repeatDays, category, emoji };
    if (emoji) saveRecent(pushRecent(recent, emoji));
    close();
    await onSave(editing, fields);
    saving = false;
  }

  function setRepeat(mode) {
    // Picking days starts from what was chosen: the school days, or just today.
    if (mode === 'pick' && repeat !== 'pick') days = repeat === 'school' ? [...SCHOOL_DAYS] : days.length ? days : [fromIso(today).getDay()];
    repeat = mode;
  }

  // The last picked day stays on: a habit needs at least one.
  function toggleDay(d) {
    if (!days.includes(d)) days = [...days, d];
    else if (days.length > 1) days = days.filter((x) => x !== d);
  }

  function remove() {
    const task = editing;
    close();
    onDelete(task);
  }

  // Taps land on the invisible date input itself, which iPhone Safari needs to open its picker.
  // Desktop browsers only open the calendar from the icon, so ask for it here too.
  function openPicker(e) {
    try {
      e.currentTarget.showPicker?.();
    } catch {
      /* the browser opens its own picker */
    }
  }

  function pickDate() {
    if (dateInput.showPicker) {
      try {
        dateInput.showPicker();
        daily = false;
        return;
      } catch {
        /* fall through to focus */
      }
    }
    dateInput.focus();
    dateInput.click();
  }

  function fromPicker(e) {
    emoji = e;
    if (e && !row.includes(e)) row = quickRow(recent, e, QUICK);
  }

  // Tapping the dimmed area above the sheet closes it.
  function backdrop(e) {
    if (e.target === dialog) close();
  }
</script>

<dialog bind:this={dialog} aria-labelledby="sheet-title" onclose={onClose} onclick={backdrop}>
  <form class="sheet" onsubmit={save} novalidate>
    <span class="grip" aria-hidden="true"></span>
    <div class="head">
      <h2 id="sheet-title">{editing ? 'Edit task' : 'New task'}</h2>
      <button class="icon-btn" type="button" aria-label="Close" onclick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>

    <label class="sr-only" for="task-title">Title</label>
    <input
      id="task-title"
      class="title-field"
      bind:this={titleInput}
      bind:value={title}
      maxlength="200"
      placeholder="What do you need to do?"
      autocomplete="off"
      enterkeyhint="done"
      aria-invalid={showError && !title.trim()}
      aria-describedby={showError && !title.trim() ? 'title-error' : undefined}
    />
    {#if showError && !title.trim()}
      <p id="title-error" class="error">Give your task a name first.</p>
    {/if}

    <label class="sr-only" for="task-notes">Notes</label>
    <textarea id="task-notes" bind:value={description} maxlength="2000" rows="2" placeholder="Notes (optional)"></textarea>

    <fieldset>
      <legend class="label">Due</legend>
      <div class="chips">
        <button type="button" class="chip daily" aria-pressed={daily} onclick={() => ((daily = true), (due = null))}>Repeats</button>
        <button type="button" class="chip" aria-pressed={!daily && due === today} onclick={() => ((daily = false), (due = today))}>Today</button>
        <button type="button" class="chip" aria-pressed={!daily && due === tomorrow} onclick={() => ((daily = false), (due = tomorrow))}>Tomorrow</button>
        <span class="date-wrap">
          <button type="button" class="chip" aria-pressed={!!picked} onclick={pickDate}>
            {picked ? shortDate(due) : 'Pick a date'}
          </button>
          <input
            class="date-input"
            type="date"
            tabindex="-1"
            aria-label="Due date"
            bind:this={dateInput}
            value={due || ''}
            onclick={openPicker}
            onchange={(e) => {
              due = e.currentTarget.value || null;
              if (due) daily = false;
            }}
          />
        </span>
        <button type="button" class="chip" aria-pressed={!daily && !due} onclick={() => ((daily = false), (due = null))}>No date</button>
      </div>
    </fieldset>

    {#if daily}
      <fieldset>
        <legend class="label">Repeats on</legend>
        <div class="chips">
          <button type="button" class="chip daily" aria-pressed={repeat === 'every'} onclick={() => setRepeat('every')}>Every day</button>
          <button type="button" class="chip daily" aria-pressed={repeat === 'school'} onclick={() => setRepeat('school')}>School days</button>
          <button type="button" class="chip daily" aria-pressed={repeat === 'pick'} onclick={() => setRepeat('pick')}>Pick days</button>
        </div>
        {#if repeat === 'pick'}
          <div class="days" role="group" aria-label="Days">
            {#each WEEK as d (d)}
              <button type="button" class="chip daily day" aria-pressed={days.includes(d)} aria-label={DAY_NAMES[d]} onclick={() => toggleDay(d)}
                >{DAY_NAMES[d][0]}</button
              >
            {/each}
          </div>
        {/if}
        <p class="note">
          {repeat === 'every'
            ? 'Shows up fresh every morning, ready to tick again.'
            : repeat === 'school'
              ? 'Shows up Monday to Friday. Weekends are off.'
              : 'Shows up on these days only.'}
        </p>
      </fieldset>
    {/if}

    {#if !daily && due}
      <fieldset>
        <legend class="label">Time</legend>
        <div class="chips">
          <button type="button" class="chip" aria-pressed={!time} onclick={() => (time = null)}>Any time</button>
          <span class="date-wrap">
            <button type="button" class="chip" aria-pressed={!!time} tabindex="-1">
              {time ? timeLabel(time) : 'Pick a time'}
            </button>
            <input
              class="date-input"
              type="time"
              aria-label="Due time"
              value={time || ''}
              onclick={openPicker}
              onchange={(e) => (time = e.currentTarget.value || null)}
            />
          </span>
        </div>
      </fieldset>
    {/if}

    <fieldset>
      <legend class="label">Category</legend>
      <div class="chips">
        {#each CATEGORIES as c (c.key)}
          <button
            type="button"
            class="chip"
            aria-pressed={category === c.key}
            style:--on={c.color}
            onclick={() => (category = category === c.key ? null : c.key)}>{c.label}</button
          >
        {/each}
      </div>
    </fieldset>

    <fieldset>
      <legend class="label">Emoji</legend>
      <div class="emoji-row">
        {#each row as e (e)}
          <button
            type="button"
            class="emoji"
            aria-pressed={emoji === e}
            aria-label="Emoji {e}"
            onclick={() => (emoji = emoji === e ? null : e)}>{e}</button
          >
        {/each}
        <button type="button" class="emoji more" aria-haspopup="dialog" onclick={() => picker.open(recent, emoji)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          More
        </button>
      </div>
    </fieldset>

    <button class="btn save" type="submit" disabled={saving}>{editing ? 'Save changes' : 'Add task'}</button>
    {#if editing}
      <button class="btn btn-ghost delete" type="button" onclick={remove}>Delete task</button>
    {/if}
  </form>
</dialog>

<EmojiPicker bind:this={picker} onPick={fromPicker} />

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
    gap: 14px;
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
  .title-field {
    height: 54px;
    border-radius: 16px;
    border: 2px solid var(--blue);
    background: var(--bg);
    padding: 0 16px;
    font-size: 18px;
    font-weight: 600;
    outline: none;
  }
  .title-field:focus {
    border-color: var(--lavender);
  }
  .title-field[aria-invalid='true'] {
    border-color: var(--late);
  }
  .error {
    margin: -8px 0 0;
    color: var(--danger);
    font-size: 14px;
    font-weight: 600;
  }
  textarea {
    border-radius: 16px;
    border: 0;
    background: var(--bg);
    padding: 14px 16px;
    font-size: 16px;
    font-weight: 500;
    resize: none;
    outline: none;
    min-height: 70px;
  }
  textarea:focus-visible {
    outline: 2px solid var(--lavender);
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend {
    padding: 0;
    margin-bottom: 8px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    min-height: 48px;
    padding: 0 14px;
    border-radius: 12px;
    border: 1.5px solid var(--line);
    background: transparent;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: transparent;
    background: var(--on, var(--lavender));
    color: var(--on-pastel);
  }
  .chip.daily[aria-pressed='true'] {
    background: var(--mint);
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin-top: 8px;
  }
  .chip.day {
    padding: 0;
  }
  .note {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--muted);
  }
  .date-wrap {
    position: relative;
    display: inline-flex;
  }
  /* The real date input sits invisibly on top of the chip, so a tap opens the phone's own date picker. */
  .date-input {
    position: absolute;
    inset: 0;
    z-index: 1;
    opacity: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 16px;
    cursor: pointer;
    -webkit-appearance: none;
    appearance: none;
  }
  .emoji-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .emoji {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: transparent;
    font-size: 24px;
    line-height: 1;
    cursor: pointer;
    padding: 0;
  }
  .emoji[aria-pressed='true'] {
    border: 2px solid var(--ink);
    background: var(--butter);
  }
  .more {
    width: auto;
    padding: 0 14px;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    font-weight: 600;
  }
  .more svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
  }
  .save {
    background: var(--blue);
    color: var(--on-pastel);
    margin-top: 4px;
  }
  .delete {
    color: var(--danger);
    min-height: 48px;
  }
</style>
