// Name helpers for the profile button and sheet. Pure, so they can be unit tested.

/** "maya.g@example.com" -> "Maya.g" (matches the trigger in 0001_foundation.sql). */
export function nameFromEmail(email = '') {
  const prefix = email.split('@')[0] || '';
  return prefix ? prefix[0].toUpperCase() + prefix.slice(1) : '';
}

/** The letter shown in the profile button. */
export function initialOf(name) {
  const ch = [...(name || '').trim()][0];
  return ch ? ch.toUpperCase() : '?';
}
