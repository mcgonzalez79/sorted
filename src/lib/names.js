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

export const NAME_MAX = 40; // profiles.display_name allows up to 40 characters

/** Tidy a name someone typed: trim, single spaces, at most NAME_MAX characters. */
export function cleanName(name = '') {
  return [...name.replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim();
}

/** Postgres initcap(): lower case, with a capital after anything that isn't a letter or digit. */
function initcap(s) {
  return s.toLowerCase().replace(/(^|[^\p{L}\p{N}])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

/**
 * True when the name is still the one made from the email when the account was created
 * (so the kid hasn't picked one yet).
 */
export function isDefaultName(name, email = '') {
  if (!name) return true;
  const prefix = email.split('@')[0] || '';
  const n = name.trim().toLowerCase();
  return n === prefix.toLowerCase() || name === initcap(prefix) || n === email.toLowerCase();
}
