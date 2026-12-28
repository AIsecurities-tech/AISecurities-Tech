/**
 * Real sign-in with Supabase Auth: email and password, Google and Microsoft (when switched on in the
 * Supabase dashboard), and an authenticator-app second factor for people who enrolled one. The role
 * and organisation come from public.profiles, which row level security protects.
 */
import type { AuthError as SbAuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { AuthError, ROLE_LABEL, type AuthProvider, type Role, type User } from './types';

const INVALID = 'That email and password do not match. Check them and try again.';
const PENDING = 'Your account is waiting for approval. An administrator needs to invite or approve you before you can sign in.';

function mapError(e: SbAuthError | Error | null): AuthError {
  const status = (e as SbAuthError | null)?.status;
  const code = (e as SbAuthError | null)?.code ?? '';
  if (status === 429 || code === 'over_request_rate_limit') return new AuthError('Too many attempts. For your security, sign-in is paused for a few minutes.', 'locked');
  if (code === 'invalid_credentials' || status === 400) return new AuthError(INVALID, 'invalid');
  if (code === 'mfa_verification_failed' || code === 'mfa_challenge_expired') return new AuthError('That code did not work. Enter the current 6-digit code from your authenticator app.', 'mfa');
  if (e && /fetch|network/i.test(e.message)) return new AuthError('We could not reach the sign-in service. Check your connection and try again.', 'network');
  return new AuthError('Something went wrong. Please try again.', 'network');
}

/** Loads the person's role and organisation. People who were never invited or approved are refused. */
async function loadUser(): Promise<User> {
  const sb = supabase();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) throw new AuthError(INVALID, 'invalid');
  const { data: p, error } = await sb.from('profiles').select('id,email,name,role,client_id,status').eq('id', auth.user.id).maybeSingle();
  if (error) throw mapError(error);
  if (!p || p.role === 'pending' || p.status !== 'active') {
    await sb.auth.signOut();
    throw new AuthError(p?.status === 'disabled' ? 'This account is turned off. Contact your administrator.' : PENDING, 'pending');
  }
  let organisation = 'AISecurities-Tech';
  if (p.client_id) {
    const { data: c } = await sb.from('clients').select('data').eq('id', p.client_id).maybeSingle();
    organisation = (c?.data as { name?: string } | null)?.name ?? p.client_id;
  }
  return { id: p.id, name: p.name, email: p.email, role: p.role as Role, organisation, clientId: p.client_id ?? undefined };
}

/** When the person enrolled an authenticator app, a second step is needed before the session is full strength. */
async function mfaChallenge(): Promise<string | null> {
  const sb = supabase();
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aal || aal.nextLevel !== 'aal2' || aal.currentLevel === 'aal2') return null;
  const { data: factors } = await sb.auth.mfa.listFactors();
  const totp = factors?.totp?.find((f) => f.status === 'verified');
  if (!totp) return null;
  const { data: ch, error } = await sb.auth.mfa.challenge({ factorId: totp.id });
  if (error || !ch) throw mapError(error);
  return `${totp.id}:${ch.id}`;
}

export function createSupabaseAuth(): AuthProvider {
  return {
    async signIn(email, password) {
      const { error } = await supabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) throw mapError(error);
      const challenge = await mfaChallenge();
      if (challenge) return { status: 'mfa', challenge, email };
      return { status: 'ok', user: await loadUser() };
    },
    async verifyMfa(challenge, code) {
      const [factorId, challengeId] = challenge.split(':');
      if (!factorId || !challengeId) throw new AuthError('This sign-in has expired. Start again.', 'mfa');
      const { error } = await supabase().auth.mfa.verify({ factorId, challengeId, code });
      if (error) throw mapError(error);
      return loadUser();
    },
    async requestPasswordReset(email) {
      // The same answer whether or not the account exists, so this cannot be used to find accounts.
      await supabase().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}reset-password` }).catch(() => undefined);
    },
    async signOut() { await supabase().auth.signOut(); },
    async restore() {
      const { data } = await supabase().auth.getSession();
      if (!data.session) return null;
      if (await mfaChallenge()) { await supabase().auth.signOut(); return null; }
      const user = await loadUser();
      const signedIn = Date.parse(data.session.user.last_sign_in_at ?? '') || Date.now();
      return { user, startedAt: signedIn };
    },
    async oauth(provider) {
      const { error } = await supabase().auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}login`, scopes: provider === 'azure' ? 'email' : undefined } });
      if (error) throw mapError(error);
    },
    async updatePassword(password) {
      const { error } = await supabase().auth.updateUser({ password });
      if (error) throw new AuthError(error.message.includes('weak') || error.code === 'weak_password' ? 'Choose a longer password: at least 10 characters, with letters and numbers.' : 'This link has expired. Ask for a new one.', 'invalid');
    },
  };
}

export const roleLabel = (r: string) => ROLE_LABEL[r as Role] ?? r;
