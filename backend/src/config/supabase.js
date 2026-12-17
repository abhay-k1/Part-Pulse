import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let supabaseClient = null;

/**
 * Returns a lazy-initialized Supabase server client when SUPABASE_URL and a key
 * (SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY) are configured.
 * Returns null otherwise so local/CI runs fall back to the seeded memory store.
 */
export function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;

  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;
  if (!env.SUPABASE_URL || !key) {
    return null;
  }

  supabaseClient = createClient(env.SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return supabaseClient;
}
