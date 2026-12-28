/** Build-time settings (Vite exposes VITE_* variables). Everything here ends up in the browser. */
export type AuthMode = 'mock' | 'api' | 'supabase';

const env = import.meta.env;

export const CONFIG = {
  brand: 'AISecurities-Tech',
  authMode: (['api', 'supabase'].includes(env.VITE_AUTH_MODE) ? env.VITE_AUTH_MODE : 'mock') as AuthMode,
  /** Supabase project (VITE_AUTH_MODE=supabase). The publishable (anon) key is meant to be public:
   *  row level security in supabase/schema.sql decides what each signed-in person can read. */
  supabase: {
    url: (env.VITE_SUPABASE_URL || '').replace(/\/$/, ''),
    key: env.VITE_SUPABASE_ANON_KEY || '',
    /** Sign-in providers switched on in the Supabase dashboard, for example "google,azure". */
    oauth: (env.VITE_SUPABASE_OAUTH || '').split(',').map((s: string) => s.trim()).filter(Boolean) as string[],
  },
  /** Public demo accounts are listed on the sign-in page when this is not "off". */
  showDemoAccounts: env.VITE_SHOW_DEMO_ACCOUNTS !== 'off',
  apiUrl: (env.VITE_API_URL || '').replace(/\/$/, ''),
  sso: {
    google: env.VITE_SSO_GOOGLE_URL || '',
    microsoft: env.VITE_SSO_MICROSOFT_URL || '',
    saml: env.VITE_SSO_SAML_URL || '',
  },
  websiteUrl: 'https://aisecurities-tech.github.io/',
  supportEmail: 'hello@example.com', // placeholder until confirmed
  /** Signed-in sessions end after this long without activity, and always after the absolute limit. */
  idleMinutes: 30,
  absoluteHours: 12,
};
