<script>
  // Top of every screen: the Tick-o logo and the profile button (the kid's initial),
  // which opens the profile sheet (milestone 4.5). Since milestone 5 the button sits on a
  // small cluster of pastel shapes led by the current tab's color.
  import Avatar from './Avatar.svelte';
  import Logo from './Logo.svelte';
  import Shapes from './Shapes.svelte';
  import { profile, initialOf, openProfile } from '../lib/profile.svelte.js';
  import { nav } from '../lib/tab.svelte.js';
  import { theme } from '../lib/theme.svelte.js';
</script>

<header class="top">
  <span class="corner" class:drawn={theme.holiday || theme.drawn} aria-hidden="true"><Shapes tab={nav.tab} /></span>
  <Logo size={26} />
  <button type="button" class="avatar" aria-label="Profile and settings" aria-haspopup="dialog" onclick={openProfile}>
    <Avatar initial={initialOf(profile.name)} avatar={profile.avatar} />
  </button>
</header>

<style>
  .top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  /* A small, soft cluster in the top-right corner, starting level with the top of the
     logo. It sits behind everything on the screen (z-index -1), so cards and text stay on top. */
  .corner {
    position: absolute;
    top: 4px;
    right: -20px;
    width: 96px;
    height: 76px;
    overflow: hidden;
    z-index: -1;
    opacity: 0.75;
  }
  /* Holiday and color theme drawings are solid, with a little more room so nothing is cut off. */
  .corner.drawn {
    width: 104px;
    height: 80px;
    opacity: 1;
  }
  .corner :global(.shapes) {
    transform: scale(0.7);
    transform-origin: top right;
    position: absolute;
    top: 0;
    right: 0;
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
