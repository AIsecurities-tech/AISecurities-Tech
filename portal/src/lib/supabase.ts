/** The one Supabase client for the app. Created only in supabase mode, so the demo never loads it. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CONFIG } from '../config';

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    if (!CONFIG.supabase.url || !CONFIG.supabase.key) throw new Error('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    client = createClient(CONFIG.supabase.url, CONFIG.supabase.key, {
      auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'aisecurities-portal-auth' },
    });
  }
  return client;
}

export const useSupabase = CONFIG.authMode === 'supabase';
