/**
 * Real sign-in against the backend. Uses the routes planned in docs/IMPLEMENTATION_PLAN.md item I-1:
 * POST /auth/login, POST /auth/mfa, POST /auth/password/forgot, POST /auth/logout. The session is an
 * httpOnly cookie set by the backend, so no token is ever stored in the browser.
 */
import { CONFIG } from '../config';
import { AuthError, type AuthProvider, type SignInResult, type User } from './types';

async function post<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${CONFIG.apiUrl}${path}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new AuthError('We could not reach the sign-in service. Check your connection and try again.', 'network');
  }
  if (res.status === 404) throw new AuthError('Sign-in is not available on this server yet.', 'unavailable');
  if (res.status === 423 || res.status === 429) throw new AuthError('Too many attempts. For your security, sign-in is paused for 15 minutes.', 'locked');
  if (res.status === 401) throw new AuthError('That email and password do not match. Check them and try again.', 'invalid');
  if (!res.ok) throw new AuthError('Something went wrong. Please try again.', 'network');
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export function createApiAuth(): AuthProvider {
  return {
    signIn: (email, password) => post<SignInResult>('/auth/login', { email, password }),
    verifyMfa: (challenge, code) => post<User>('/auth/mfa', { challenge, code }),
    requestPasswordReset: (email) => post<void>('/auth/password/forgot', { email }),
    signOut: () => post<void>('/auth/logout'),
  };
}
