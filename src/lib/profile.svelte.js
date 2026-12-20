import { supabase } from './supabase.js';
import { nameFromEmail, cleanName, isDefaultName } from './names.js';

export { initialOf } from './names.js';

// The signed-in kid's profile (display name), plus whether the profile sheet is open.
// The name comes from the profiles table; until it loads (or if it can't), we fall
// back to the start of their email, the same way the database trigger names them.
// `askName` turns on the first-time "What should we call you?" card (milestone 5.5).
export const profile = $state({ id: '', name: '', email: '', sheetOpen: false, askName: false });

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
  const { data, error } = await supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle();
  if (error) return console.error(error);
  if (data?.display_name) profile.name = data.display_name;
  profile.askName = isDefaultName(data?.display_name, profile.email) && !alreadyAsked(profile.id);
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
}

export const openProfile = () => (profile.sheetOpen = true);
