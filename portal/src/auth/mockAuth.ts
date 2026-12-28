/**
 * DEMO sign-in for the UI template. It runs entirely in the browser, so it is NOT security: it only
 * lets you click through the signed-in screens. Real sign-in uses apiAuth.ts (VITE_AUTH_MODE=api).
 * Behaviour mirrors the planned backend (plan item I-1): same error for unknown email and wrong
 * password, lockout after 5 failures for 15 minutes, and a 6-digit verification code.
 */
import { AuthError, type AuthProvider, type User } from './types';

export const DEMO_PASSWORD = 'Demo@2026';
export const DEMO_USERS: User[] = [
  { id: 'u-admin', name: 'Asha Mehta', email: 'admin@demo.aisecurities.tech', role: 'super_admin', organisation: 'AISecurities-Tech' },
  { id: 'u-analyst', name: 'Rahul Verma', email: 'analyst@demo.aisecurities.tech', role: 'security_analyst', organisation: 'AISecurities-Tech' },
  { id: 'u-client', name: 'Priya Shah', email: 'client@demo.aisecurities.tech', role: 'client_admin', organisation: 'Example Retail (demo)', clientId: 'c1' },
  { id: 'u-viewer', name: 'Dev Patel', email: 'viewer@demo.aisecurities.tech', role: 'client_viewer', organisation: 'Example Retail (demo)', clientId: 'c1' },
];

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
const INVALID = 'That email and password do not match. Check them and try again.';

export function createMockAuth(now: () => number = Date.now): AuthProvider {
  const failures = new Map<string, { count: number; lockedUntil: number }>();
  const challenges = new Map<string, User>();
  const wait = () => new Promise((r) => setTimeout(r, 350));

  return {
    async signIn(email, password) {
      await wait();
      const key = email.trim().toLowerCase();
      const f = failures.get(key);
      if (f && f.lockedUntil > now()) throw new AuthError('Too many attempts. For your security, sign-in is paused for 15 minutes.', 'locked');
      const user = DEMO_USERS.find((u) => u.email === key);
      if (!user || password !== DEMO_PASSWORD) {
        const count = (f && f.lockedUntil <= now() && f.lockedUntil !== 0 ? 0 : f?.count ?? 0) + 1;
        failures.set(key, { count, lockedUntil: count >= MAX_FAILURES ? now() + LOCK_MS : 0 });
        throw new AuthError(count >= MAX_FAILURES ? 'Too many attempts. For your security, sign-in is paused for 15 minutes.' : INVALID, count >= MAX_FAILURES ? 'locked' : 'invalid');
      }
      failures.delete(key);
      const challenge = `ch-${Math.random().toString(36).slice(2)}`;
      challenges.set(challenge, user);
      return { status: 'mfa', challenge, email: user.email };
    },
    async verifyMfa(challenge, code) {
      await wait();
      const user = challenges.get(challenge);
      if (!user) throw new AuthError('This sign-in has expired. Start again.', 'mfa');
      if (!/^\d{6}$/.test(code)) throw new AuthError('Enter the 6-digit code from your authenticator app.', 'mfa');
      challenges.delete(challenge);
      return user;
    },
    async requestPasswordReset() { await wait(); },
    async signOut() {},
  };
}
