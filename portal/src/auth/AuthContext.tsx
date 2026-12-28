import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { CONFIG } from '../config';
import { createApiAuth } from './apiAuth';
import { createMockAuth } from './mockAuth';
import { createSupabaseAuth } from './supabaseAuth';
import type { AuthProvider, Session, SignInResult, User } from './types';

const KEY = 'portal-session';
const provider: AuthProvider = CONFIG.authMode === 'api' ? createApiAuth() : CONFIG.authMode === 'supabase' ? createSupabaseAuth() : createMockAuth();

/** A stored session is valid only within the idle and absolute limits. */
export function sessionValid(s: Session | null, now = Date.now()): s is Session {
  if (!s) return false;
  return now - s.lastActive < CONFIG.idleMinutes * 60_000 && now - s.startedAt < CONFIG.absoluteHours * 3_600_000;
}

function load(): Session | null {
  try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Session | null; return sessionValid(s) ? s : null; } catch { return null; }
}
function save(s: Session | null) {
  try { if (s) sessionStorage.setItem(KEY, JSON.stringify(s)); else sessionStorage.removeItem(KEY); } catch { /* storage blocked */ }
}

interface AuthValue {
  user: User | null;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  verifyMfa: (challenge: string, code: string) => Promise<User>;
  requestPasswordReset: (email: string) => Promise<void>;
  signOut: (reason?: 'idle') => Promise<void>;
  endedReason: 'idle' | null;
  /** True while an existing session is being checked on first load. */
  restoring: boolean;
  /** Why an automatic sign-in was refused, for example an account waiting for approval. */
  restoreError: string;
  oauth: (provider: 'google' | 'azure') => Promise<void>;
  updatePassword: ((password: string) => Promise<void>) | null;
}
const Ctx = createContext<AuthValue | null>(null);

export function AuthProviderRoot({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(load);
  const [endedReason, setEnded] = useState<'idle' | null>(null);
  const [restoring, setRestoring] = useState(() => !session && !!provider.restore);
  const [restoreError, setRestoreError] = useState('');

  const start = useCallback((user: User, startedAt = Date.now()) => {
    const s = { user, startedAt, lastActive: Date.now() };
    if (!sessionValid(s)) return null;
    save(s); setSession(s); setEnded(null);
    return s;
  }, []);

  // A session may already exist: another tab, or the return from Google or Microsoft.
  useEffect(() => {
    if (session || !provider.restore) return;
    let live = true;
    provider.restore()
      .then((r) => { if (live && r && !start(r.user, r.startedAt)) void provider.signOut(); })
      .catch((e: unknown) => { if (live) setRestoreError(e instanceof Error ? e.message : ''); })
      .finally(() => { if (live) setRestoring(false); });
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const signOut = useCallback(async (reason?: 'idle') => {
    await provider.signOut().catch(() => undefined);
    save(null); setSession(null); setEnded(reason ?? null);
  }, []);

  // Keep the session alive while the person is active; end it after the idle limit.
  useEffect(() => {
    if (!session) return;
    const touch = () => setSession((s) => { if (!s) return s; const n = { ...s, lastActive: Date.now() }; save(n); return n; });
    const events = ['pointerdown', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const timer = window.setInterval(() => { if (!sessionValid(load())) void signOut('idle'); }, 30_000);
    return () => { events.forEach((e) => window.removeEventListener(e, touch)); window.clearInterval(timer); };
  }, [session?.user.id, signOut]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<AuthValue>(() => ({
    user: session?.user ?? null,
    endedReason, restoring, restoreError,
    signIn: async (email, password) => {
      const r = await provider.signIn(email, password);
      if (r.status === 'ok') start(r.user);
      return r;
    },
    verifyMfa: async (challenge, code) => {
      const user = await provider.verifyMfa(challenge, code);
      start(user);
      return user;
    },
    oauth: async (p) => { if (!provider.oauth) throw new Error('unavailable'); await provider.oauth(p); },
    updatePassword: provider.updatePassword ? (pw) => provider.updatePassword!(pw) : null,
    requestPasswordReset: (email) => provider.requestPasswordReset(email),
    signOut,
  }), [session, endedReason, restoring, restoreError, signOut, start]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProviderRoot');
  return v;
}

/** Sends signed-out visitors to the sign-in page, remembering where they wanted to go. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, restoring } = useAuth();
  const loc = useLocation();
  if (!user && restoring) return <div className="boot" role="status">Checking your session…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}
