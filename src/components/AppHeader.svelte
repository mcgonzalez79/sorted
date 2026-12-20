<script>
  // Top of every screen: the Tick-o logo and the profile button (the kid's initial),
  // which opens the profile sheet (milestone 4.5).
  import Logo from './Logo.svelte';
  import { profile, initialOf, openProfile } from '../lib/profile.svelte.js';
</script>

<header class="top">
  <Logo size={26} />
  <button type="button" class="avatar" aria-label="Profile and settings" aria-haspopup="dialog" onclick={openProfile}>
    <span aria-hidden="true">{initialOf(profile.name)}</span>
  </button>
</header>

<style>
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 0;
    padding: 0;
    background: var(--butter);
    color: var(--on-pastel);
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
    inset: -2px;
  }
</style>
