<script>
  // Top of every screen: the Tick-o logo and the profile button (the kid's initial),
  // which opens the profile sheet (milestone 4.5). Since milestone 5 the button sits on a
  // small cluster of pastel shapes led by the current tab's color.
  import Logo from './Logo.svelte';
  import Shapes from './Shapes.svelte';
  import { profile, initialOf, openProfile } from '../lib/profile.svelte.js';
  import { nav } from '../lib/tab.svelte.js';
</script>

<header class="top">
  <span class="corner"><Shapes tab={nav.tab} /></span>
  <Logo size={26} />
  <button type="button" class="avatar" aria-label="Profile and settings" aria-haspopup="dialog" onclick={openProfile}>
    <span aria-hidden="true">{initialOf(profile.name)}</span>
  </button>
</header>

<style>
  .top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  /* The cluster tucks into the screen's top-right corner, cut off by the edges like a sticker. */
  .corner {
    position: absolute;
    top: calc(-16px - env(safe-area-inset-top));
    right: -20px;
    width: 130px;
    height: 104px;
    overflow: hidden;
    display: flex;
    justify-content: flex-end;
    z-index: 0;
  }
  .corner :global(.shapes) {
    margin: -8px -14px 0 0;
  }
  .top > :global(*:not(.corner)) {
    position: relative;
    z-index: 1;
  }
  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 2.5px solid var(--ink);
    padding: 0;
    background: var(--bg);
    color: var(--ink);
    font: 700 18px var(--font-ui);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
  }
  /* 48px touch target around the 44px circle */
  .avatar::before {
    content: '';
    position: absolute;
    inset: -4.5px;
  }
</style>
