import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Layers, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { DEMO_PASSWORD, DEMO_USERS } from '../auth/mockAuth';
import { AuthError, ROLE_LABEL } from '../auth/types';
import { LogoMark, ThemeToggle, Wordmark } from '../components/common';
import { CONFIG } from '../config';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const GoogleG = () => (
  <svg className="sso-logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" /><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" /><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z" /><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" /></svg>
);
const MsLogo = () => (
  <svg className="sso-logo" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="10.5" height="10.5" fill="#F25022" /><rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00" /><rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF" /><rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" /></svg>
);

type Step = 'credentials' | 'mfa' | 'forgot' | 'forgot-sent';

export function LoginPage() {
  const { user, signIn, verifyMfa, requestPasswordReset, endedReason, restoreError, oauth } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string } | null)?.from || '/app';
  const handoff = new URLSearchParams(loc.search);
  const [step, setStep] = useState<Step>(handoff.get('step') === 'forgot' ? 'forgot' : 'credentials');
  const [email, setEmail] = useState(handoff.get('email') ?? '');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [caps, setCaps] = useState(false);
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(endedReason === 'idle' ? 'You were signed out after 30 minutes without activity.' : '');
  useEffect(() => { if (restoreError) setError(restoreError); }, [restoreError]);
  const [busy, setBusy] = useState(false);
  const focusRef = useRef<HTMLInputElement>(null);

  useEffect(() => { focusRef.current?.focus(); setError(''); }, [step]);
  // Arrived from the website's "Continue with Google / Microsoft / single sign-on" buttons.
  const ssoParam = handoff.get('sso');
  useEffect(() => {
    if (!ssoParam || user) return;
    if (ssoParam === 'google') sso(CONFIG.sso.google, 'Google', 'google');
    else if (ssoParam === 'microsoft' || ssoParam === 'azure') sso(CONFIG.sso.microsoft, 'Microsoft', 'azure');
    else sso(CONFIG.sso.saml, 'Single sign-on');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (user) return <Navigate to={from} replace />;

  const fail = (e: unknown) => setError(e instanceof AuthError ? e.message : 'Something went wrong. Please try again.');

  const onCredentials = async (e: React.FormEvent) => {
    e.preventDefault(); setNotice('');
    if (!EMAIL_RE.test(email.trim())) { setError('Enter your work email, like you@company.com.'); focusRef.current?.focus(); return; }
    if (!password) { setError('Enter your password.'); return; }
    setBusy(true); setError('');
    try {
      const r = await signIn(email.trim(), password);
      if (r.status === 'mfa') { setChallenge(r.challenge); setStep('mfa'); } else nav(from, { replace: true });
    } catch (err) { fail(err); } finally { setBusy(false); }
  };
  const onMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError('Enter the 6-digit code from your authenticator app.'); return; }
    setBusy(true); setError('');
    try { await verifyMfa(challenge, code); nav(from, { replace: true }); } catch (err) { fail(err); } finally { setBusy(false); }
  };
  const onForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) { setError('Enter your work email, like you@company.com.'); return; }
    setBusy(true);
    try { await requestPasswordReset(email.trim()); } catch { /* same answer either way: no account enumeration */ }
    setBusy(false); setStep('forgot-sent');
  };
  const sso = (url: string, name: string, provider?: 'google' | 'azure') => {
    setError('');
    if (CONFIG.authMode === 'supabase' && provider && CONFIG.supabase.oauth.includes(provider)) {
      setBusy(true); oauth(provider).catch(fail).finally(() => setBusy(false)); return;
    }
    if (url) { window.location.assign(url); return; }
    setNotice(`${name} sign-in is not set up for this portal yet. Use your email and password, or ask your administrator.`);
  };
  const demoNote = CONFIG.authMode === 'mock' ? 'Select Sign in, then enter any 6-digit code.' : 'Select Sign in.';
  const fillDemo = (e: string) => { setEmail(e); setPassword(DEMO_PASSWORD); setError(''); setNotice(`Demo account filled in. ${demoNote}`); };

  return (
    <div className="auth">
      <div className="auth-bg" aria-hidden="true"><i /><i /><i /></div>
      <header className="auth-top">
        <a className="brand" href={CONFIG.websiteUrl}><LogoMark /><Wordmark /></a>
        <ThemeToggle />
      </header>
      <main className="auth-grid">
        <section className="auth-brand" aria-label="About the portal">
          <p className="eyebrow">Customer portal</p>
          <h2>Your security, <span className="grad">in one place.</span></h2>
          <ul className="auth-perks">
            {[[Layers, 'One view of every risk', 'Applications, APIs, cloud, networks and AI.'], [ShieldCheck, 'Findings you can trust', 'Every issue reviewed by an analyst.'], [RefreshCw, 'Fix and prove it', 'Owners, deadlines and one-click retests.']].map(([I, t, x], i) => {
              const Ico = I as typeof Layers;
              return <li key={i} style={{ ['--k' as string]: i }}><span className="ico-tile"><Ico size={20} /></span><span><b>{t as string}</b><small>{x as string}</small></span></li>;
            })}
          </ul>
        </section>

        <section className="auth-card" aria-labelledby="auth-h">
          {step === 'credentials' && (<>
            <h1 id="auth-h">Sign in to {CONFIG.brand}</h1>
            <p className="muted">Welcome back. Choose how your organisation signs in.</p>
            <div className="sso-list">
              <button type="button" className="sso-btn" onClick={() => sso(CONFIG.sso.google, 'Google', 'google')}><GoogleG /><span>Continue with Google</span></button>
              <button type="button" className="sso-btn" onClick={() => sso(CONFIG.sso.microsoft, 'Microsoft', 'azure')}><MsLogo /><span>Continue with Microsoft</span></button>
              <button type="button" className="sso-btn" onClick={() => sso(CONFIG.sso.saml, 'Single sign-on')}><KeyRound className="sso-logo" size={20} /><span>Continue with single sign-on</span></button>
            </div>
            <div className="divider"><span>or sign in with email</span></div>
            <form onSubmit={onCredentials} noValidate className="auth-form">
              <label htmlFor="email">Work email</label>
              <input ref={focusRef} id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-invalid={!!error && !EMAIL_RE.test(email.trim())} />
              <div className="label-row"><label htmlFor="password">Password</label><button type="button" className="link-btn" onClick={() => setStep('forgot')}>Forgot password?</button></div>
              <div className="pw-wrap">
                <input id="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCaps(e.getModifierState('CapsLock'))} aria-describedby={caps ? 'caps' : undefined} />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'}>{showPw ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {caps && <p className="hint warn" id="caps">Caps Lock is on.</p>}
              <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={17} /></button>
            </form>
          </>)}

          {step === 'mfa' && (
            <form onSubmit={onMfa} noValidate className="auth-form">
              <button type="button" className="back-btn" onClick={() => { setStep('credentials'); setCode(''); }}><ArrowLeft size={16} />Back</button>
              <span className="ico-tile big"><ShieldCheck size={26} /></span>
              <h1 id="auth-h">Verify it’s you</h1>
              <p className="muted">Enter the 6-digit code from your authenticator app for {email.trim()}.</p>
              <label htmlFor="code">Verification code</label>
              <input ref={focusRef} id="code" className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" />
              <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Verifying…' : 'Verify and continue'}<ArrowRight size={17} /></button>
              <p className="hint">Lost your device? Use a recovery code, or ask your administrator to reset your second factor.</p>
            </form>
          )}

          {step === 'forgot' && (
            <form onSubmit={onForgot} noValidate className="auth-form">
              <button type="button" className="back-btn" onClick={() => setStep('credentials')}><ArrowLeft size={16} />Back to sign in</button>
              <h1 id="auth-h">Reset your password</h1>
              <p className="muted">Enter your work email. If it belongs to an account, we will send a reset link that works for 30 minutes.</p>
              <label htmlFor="reset-email">Work email</label>
              <input ref={focusRef} id="reset-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
              <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
            </form>
          )}

          {step === 'forgot-sent' && (
            <div className="auth-form">
              <span className="ico-tile big"><Lock size={26} /></span>
              <h1 id="auth-h">Check your email</h1>
              <p className="muted">If {email.trim()} belongs to an account, a reset link is on its way. It works once, for 30 minutes.</p>
              <button type="button" className="btn btn-secondary btn-block" onClick={() => setStep('credentials')}>Back to sign in</button>
            </div>
          )}

          {error && <p className="form-msg err" role="alert">{error}</p>}
          {notice && !error && <p className="form-msg info" role="status">{notice}</p>}

          <p className="auth-tip"><Lock size={16} /><span>We never ask for your password or verification code by email, chat or phone.</span></p>

          {CONFIG.authMode !== 'api' && CONFIG.showDemoAccounts && step === 'credentials' && (
            <details className="demo-box">
              <summary>Demo accounts</summary>
              {CONFIG.authMode === 'mock'
                ? <p className="hint">This build signs in inside your browser so you can explore the screens. It is not secure and holds no real data. Password for every account: <code>{DEMO_PASSWORD}</code>, then any 6-digit code.</p>
                : <p className="hint">Shared demo accounts with fictional clients. Changes are saved and seen by everyone using the demo, and reset every night. Password for every account: <code>{DEMO_PASSWORD}</code>.</p>}
              <ul>{DEMO_USERS.map((u) => <li key={u.id}><button type="button" onClick={() => fillDemo(u.email)}><b>{ROLE_LABEL[u.role]}</b><small>{u.email}</small></button></li>)}</ul>
            </details>
          )}
        </section>
      </main>
      <footer className="auth-foot"><span>© {new Date().getFullYear()} {CONFIG.brand}</span><a href={`${CONFIG.websiteUrl}privacy/`}>Privacy</a><a href={`${CONFIG.websiteUrl}terms/`}>Terms</a><a href={`${CONFIG.websiteUrl}trust/`}>Security</a></footer>
    </div>
  );
}
