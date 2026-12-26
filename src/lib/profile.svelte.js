import { supabase } from './supabase.js';
import { PLAIN, dress, pack, unpack } from './avatar.js';
import { setLook, theme } from './theme.svelte.js';
import { nameFromEmail, cleanName, isDefaultName } from './names.js';

export { initialOf } from './names.js';

// The signed-in kid's profile (display name), plus whether the profile sheet is open.
// The name comes from the profiles table; until it loads (or if it can't), we fall
// back to the start of their email, the same way the database trigger names them.
// `avatar` is their avatar (lib/avatar.js, milestone 8); `canDress` turns true once the saved color
// theme and avatar have loaded, so they can be changed (it stays false until SQL 0005 has been run).
// `askName` turns on the first-time "What should we call you?" card (milestone 5.5).
export const profile = $state({ id: '', name: '', email: '', sheetOpen: false, askName: false, avatar: { ...PLAIN }, canDress: false });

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

/** Read the chosen color theme and avatar. */
async function loadOutfit(id) {
  const { data, error } = await supabase.from('profiles').select('look, avatar').eq('id', id).maybeSingle();
  if (profile.id !== id) return; // logged out meanwhile
  if (error || !data) return console.error(error);
  setLook(data.look);
  profile.avatar = unpack(data.avatar);
  savedAvatar = pack(profile.avatar);
  profile.canDress = true;
}

/** Put on a color theme. Returns whether it saved. */
export async function saveLook(key) {
  const id = profile.id;
  const before = theme.look;
  setLook(key);
  const { error } = await supabase.from('profiles').update({ look: key }).eq('id', id);
  if (!error) return true;
  console.error(error);
  if (profile.id === id && theme.look === key) setLook(before);
  return false;
}

let savedAvatar = null; // the avatar as the database has it, or null before it has loaded
let avatarTimer;
let onAvatarFail;

/** Change parts of the avatar. It shows right away, and saves after a short pause between taps. */
export function wearAvatar(change, onFail) {
  profile.avatar = dress(profile.avatar, change);
  onAvatarFail = onFail;
  clearTimeout(avatarTimer);
  avatarTimer = setTimeout(flushAvatar, 400);
}

let saving = Promise.resolve();

/** Save the avatar now, if it changed. One save at a time, so an older one can't land last. */
export function flushAvatar() {
  clearTimeout(avatarTimer);
  const id = profile.id;
  saving = saving.then(async () => {
    const line = pack(profile.avatar);
    if (profile.id !== id || savedAvatar === null || line === savedAvatar) return;
    const { error } = await supabase.from('profiles').update({ avatar: line }).eq('id', id);
    if (profile.id !== id) return;
    if (!error) return void (savedAvatar = line);
    console.error(error);
    if (pack(profile.avatar) !== line) return; // changed again meanwhile; that save is next
    profile.avatar = unpack(savedAvatar);
    onAvatarFail?.();
  });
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
  clearTimeout(avatarTimer);
  savedAvatar = null;
  profile.avatar = { ...PLAIN };
  profile.canDress = false;
  setLook(null); // the login screen, and whoever logs in next, start with the usual look
}

export const openProfile = () => (profile.sheetOpen = true);
