import { supabase } from './supabase.js';

// Shared auth state. `ready` turns true once we know whether someone is logged in,
// so the app doesn't flash the login screen on every launch.
export const auth = $state({ ready: false, session: null });

supabase.auth.getSession().then(({ data }) => {
  auth.session = data.session;
  auth.ready = true;
});

supabase.auth.onAuthStateChange((_event, session) => {
  auth.session = session;
  auth.ready = true;
});

export async function logIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return null;
  if (error.status === 400 || /invalid/i.test(error.message)) {
    return "That email and password don't match. Try again, or ask a parent to reset it.";
  }
  if (error.name === 'AuthRetryableFetchError' || /fetch|network/i.test(error.message)) {
    return "Can't reach Sorted right now. Check your connection and try again.";
  }
  return error.message;
}

export async function logOut() {
  await supabase.auth.signOut();
}
