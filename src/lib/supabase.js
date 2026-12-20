import { createClient } from '@supabase/supabase-js';

// These two values are public by design: the publishable key only allows what
// row-level security permits. Never put the secret (service role) key here.
// Override them for a different project with a .env.local file:
//   VITE_SUPABASE_URL=...  VITE_SUPABASE_PUBLISHABLE_KEY=...
const url = import.meta.env.VITE_SUPABASE_URL || 'https://vtqedoltdlwdejjftbuj.supabase.co';
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_tijPX9025sFp1SBsPy9LRw_fAzRitXt';

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true, // stay logged in on the phone
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
