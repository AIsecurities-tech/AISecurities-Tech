import { ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { AuthError } from '../auth/types';
import { LogoMark, ThemeToggle, Wordmark } from '../components/common';
import { CONFIG } from '../config';

/** Where password reset and invitation links land: the person chooses a new password. */
export function ResetPasswordPage() {
  const { updatePassword, user, restoring } = useAuth();
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 10 || !/[a-z]/i.test(pw) || !/\d/.test(pw)) { setError('Use at least 10 characters, with letters and numbers.'); return; }
    if (pw !== pw2) { setError('The two passwords do not match.'); return; }
    if (!updatePassword) return;
    setBusy(true); setError('');
    try { await updatePassword(pw); nav('/app', { replace: true }); } catch (err) { setError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.'); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-bg" aria-hidden="true"><i /><i /><i /></div>
      <header className="auth-top"><a className="brand" href={CONFIG.websiteUrl}><LogoMark /><Wordmark /></a><ThemeToggle /></header>
      <main className="auth-grid single">
        <section className="auth-card" aria-labelledby="auth-h">
          <span className="ico-tile big"><KeyRound size={26} /></span>
          <h1 id="auth-h">Choose a new password</h1>
          {!updatePassword || (!restoring && !user) ? (<>
            <p className="muted">This link has expired or was already used. Ask for a new one from the sign-in page.</p>
            <Link className="btn btn-secondary btn-block" to="/login">Back to sign in</Link>
          </>) : restoring ? <p className="muted" role="status">Checking your link…</p> : (
            <form onSubmit={submit} noValidate className="auth-form">
              <p className="muted">For {user!.email}. Use at least 10 characters, with letters and numbers.</p>
              <label htmlFor="new-pw">New password</label>
              <div className="pw-wrap">
                <input id="new-pw" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
                <button type="button" className="pw-toggle" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <label htmlFor="new-pw2">Type it again</label>
              <input id="new-pw2" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
              <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save and continue'}<ArrowRight size={17} /></button>
            </form>
          )}
          {error && <p className="form-msg err" role="alert">{error}</p>}
        </section>
      </main>
    </div>
  );
}
