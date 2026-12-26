import { supabase } from './supabase.js';
import { avatarOf } from './looks.js';
import { setLook, theme } from './theme.svelte.js';
import { nameFromEmail, cleanName, isDefaultName } from './names.js';

export { initialOf } from './names.js';

// The signed-in kid's profile (display name), plus whether the profile sheet is open.
// The name comes from the profiles table; until it loads (or if it can't), we fall
// back to the start of their email, the same way the database trigger names them.
// `avatar` is the item on their avatar (milestone 8); `canDress` turns true once the saved color
// theme and avatar have loaded, so they can be changed (it stays false until SQL 0005 has been run).
// `askName` turns on the first-time "What should we call you?" card (milestone 5.5).
export const profile = $state({ id: '', name: '', email: '', sheetOpen: false, askName: false, avatar: 'none', canDress: false });

const askedKey = (id) => `sorted.nameAsked.${id}`;

function alreadyAsked(id) {
  try {
    return localStorage.getItem(askedKey(id)) === '1';
  } catch {
    return false;
  }
}

/** Remember on this phone that we've asked for a name, so the card shows only once. */
export function markNameAsked() {
  profile.askName = false;
  try {
    localStorage.setItem(askedKey(profile.id), '1');
  } catch {
    /* private mode: it may ask again next time */
  }
}

export async function loadProfile(user) {
  profile.id = user?.id || '';
  profile.email = user?.email || '';
  profile.name = profile.name || nameFromEmail(profile.email);
  loadOutfit(profile.id);
  const { data, error } = await supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle();
  if (error) return console.error(error);
  if (data?.display_name) profile.name = data.display_name;
  profile.askName = isDefaultName(data?.display_name, profile.email) && !alreadyAsked(profile.id);
}

/** Read the chosen color theme and avatar item. */
async function loadOutfit(id) {
  const { data, error } = await supabase.from('profiles').select('look, avatar').eq('id', id).maybeSingle();
  if (profile.id !== id) return; // logged out meanwhile
  if (error || !data) return console.error(error);
  setLook(data.look);
  profile.avatar = avatarOf(data.avatar).key;
  profile.canDress = true;
}

/** Put on a color theme ({ look }) or an avatar item ({ avatar }). Returns whether it saved. */
export async function saveOutfit(change) {
  const id = profile.id;
  const before = { look: theme.look, avatar: profile.avatar };
  const wear = (o) => {
    if ('look' in o) setLook(o.look);
    if ('avatar' in o) profile.avatar = o.avatar;
  };
  wear(change);
  const { error } = await supabase.from('profiles').update(change).eq('id', id);
  if (!error) return true;
  console.error(error);
  if (profile.id === id) wear('look' in change ? { look: before.look } : { avatar: before.avatar });
  return false;
}

/** Change the display name. Returns an error message, or '' when it saved. */
export async function saveName(raw) {
  const name = cleanName(raw);
  if (!name) return 'Type a name first.';
  const before = profile.name;
  profile.name = name;
  const { error } = await supabase.from('profiles').update({ display_name: name }).eq('id', profile.id);
  if (error) {
    console.error(error);
    profile.name = before;
    return "Couldn't save that. Check your connection and try again.";
  }
  return '';
}

export function clearProfile() {
  profile.id = '';
  profile.name = '';
  profile.email = '';
  profile.sheetOpen = false;
  profile.askName = false;
  profile.avatar = 'none';
  profile.canDress = false;
  setLook(null); // the login screen, and whoever logs in next, start with the usual look
}

export const openProfile = () => (profile.sheetOpen = true);
