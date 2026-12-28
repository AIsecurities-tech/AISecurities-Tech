export type Role = 'super_admin' | 'security_lead' | 'security_analyst' | 'auditor' | 'client_admin' | 'client_viewer';

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: 'Platform administrator',
  security_lead: 'Security lead',
  security_analyst: 'Security analyst',
  auditor: 'Auditor',
  client_admin: 'Client administrator',
  client_viewer: 'Client viewer',
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  organisation: string;
  /** The client organisation of a client user; staff have none. */
  clientId?: string;
}

export interface Session { user: User; startedAt: number; lastActive: number }

/** Result of the first sign-in step: either a second factor is needed, or the user is signed in. */
export type SignInResult = { status: 'mfa'; challenge: string; email: string } | { status: 'ok'; user: User };

export class AuthError extends Error {
  constructor(message: string, readonly code: 'invalid' | 'locked' | 'mfa' | 'network' | 'unavailable' | 'pending') { super(message); }
}

/** One interface for the demo provider and the real backend, so screens do not change when switching. */
export interface AuthProvider {
  signIn(email: string, password: string): Promise<SignInResult>;
  verifyMfa(challenge: string, code: string): Promise<User>;
  requestPasswordReset(email: string): Promise<void>;
  signOut(): Promise<void>;
  /** Picks up a session that already exists (another tab, or the return from Google or Microsoft). */
  restore?(): Promise<{ user: User; startedAt: number } | null>;
  /** Starts sign-in with an identity provider; the browser leaves the page. */
  oauth?(provider: 'google' | 'azure'): Promise<void>;
  /** Sets a new password after a reset or invitation link. */
  updatePassword?(password: string): Promise<void>;
}
