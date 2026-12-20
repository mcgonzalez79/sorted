import { supabase } from './supabase.js';
import { nameFromEmail } from './names.js';

export { initialOf } from './names.js';

// The signed-in kid's profile (display name), plus whether the profile sheet is open.
// The name comes from the profiles table; until it loads (or if it can't), we fall
// back to the start of their email, the same way the database trigger names them.
export const profile = $state({ name: '', email: '', sheetOpen: false });

export async function loadProfile(user) {
  profile.email = user?.email || '';
  profile.name = profile.name || nameFromEmail(profile.email);
  const { data, error } = await supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle();
  if (error) return console.error(error);
  if (data?.display_name) profile.name = data.display_name;
}

export function clearProfile() {
  profile.name = '';
  profile.email = '';
  profile.sheetOpen = false;
}

export const openProfile = () => (profile.sheetOpen = true);
