import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { AuthProviderRoot, sessionValid } from './auth/AuthContext';
import { createMockAuth, DEMO_PASSWORD, DEMO_USERS } from './auth/mockAuth';
import { AuthError } from './auth/types';
import { canSee, FEATURES, GROUPS, menuFor, visibleFeatures } from './features/registry';
import { SCREENS } from './screens';
import * as SEED from './data/seed';
import { sha256 } from './data/sha256';
import { verifyChain } from './data/store';

afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); });

describe('demo sign-in rules', () => {
  const admin = DEMO_USERS[0]!.email;
  it('asks for a second factor, then accepts any 6-digit code', async () => {
    const auth = createMockAuth();
    const r = await auth.signIn(admin, DEMO_PASSWORD);
    expect(r.status).toBe('mfa');
    if (r.status !== 'mfa') return;
    await expect(auth.verifyMfa(r.challenge, '12ab')).rejects.toBeInstanceOf(AuthError);
    expect((await auth.verifyMfa(r.challenge, '123456')).email).toBe(admin);
    await expect(auth.verifyMfa(r.challenge, '123456')).rejects.toThrow(/expired/);
  });
  it('gives the same message for an unknown email and a wrong password', async () => {
    const auth = createMockAuth();
    const a = await auth.signIn('nobody@example.com', DEMO_PASSWORD).catch((e: Error) => e.message);
    const b = await auth.signIn(admin, 'wrong').catch((e: Error) => e.message);
    expect(a).toBe(b);
  });
  it('locks the account after 5 failures for 15 minutes', async () => {
    let t = 1_000_000;
    const auth = createMockAuth(() => t);
    for (let i = 0; i < 5; i++) await auth.signIn(admin, 'wrong').catch(() => undefined);
    await expect(auth.signIn(admin, DEMO_PASSWORD)).rejects.toMatchObject({ code: 'locked' });
    t += 15 * 60 * 1000 + 1;
    expect((await auth.signIn(admin, DEMO_PASSWORD)).status).toBe('mfa');
  });
});

describe('sessions', () => {
  const user = DEMO_USERS[0]!;
  it('expire after 30 idle minutes and after 12 hours in total', () => {
    const now = 10_000_000_000;
    expect(sessionValid({ user, startedAt: now - 1000, lastActive: now - 1000 }, now)).toBe(true);
    expect(sessionValid({ user, startedAt: now - 1000, lastActive: now - 31 * 60_000 }, now)).toBe(false);
    expect(sessionValid({ user, startedAt: now - 13 * 3_600_000, lastActive: now }, now)).toBe(false);
    expect(sessionValid(null)).toBe(false);
  });
});

describe('feature menu', () => {
  it('has unique ids, a known group and a real screen for every module', () => {
    expect(new Set(FEATURES.map((f) => f.id)).size).toBe(FEATURES.length);
    for (const f of FEATURES) expect(GROUPS.some((g) => g.id === f.group)).toBe(true);
    for (const f of FEATURES) expect(SCREENS[f.id], f.id).toBeTypeOf('function');
  });
  it('shows clients no staff or admin modules, and admins everything', () => {
    expect(visibleFeatures('client_viewer').every((f) => f.audience === 'all')).toBe(true);
    expect(visibleFeatures('super_admin')).toHaveLength(FEATURES.length);
    expect(canSee(FEATURES.find((f) => f.id === 'audit')!, 'security_analyst')).toBe(true);
    expect(canSee(FEATURES.find((f) => f.id === 'billing')!, 'security_analyst')).toBe(false);
  });
  it('filters the menu by text and drops empty groups', () => {
    const m = menuFor('super_admin', 'cloud');
    expect(m.length).toBeGreaterThan(0);
    for (const g of m) for (const i of g.items) expect(`${i.label} ${i.summary}`.toLowerCase()).toContain('cloud');
    expect(menuFor('super_admin', 'zzzz')).toEqual([]);
  });
});

describe('sign-in to sign-out flow', () => {
  const app = (path: string) => render(<MemoryRouter initialEntries={[path]}><AuthProviderRoot><AppRoutes /></AuthProviderRoot></MemoryRouter>);

  it('sends signed-out visitors to sign-in, then into the app and back out', async () => {
    app('/app/cloud');
    expect(await screen.findByRole('heading', { name: /sign in to/i })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: DEMO_USERS[2]!.email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: DEMO_PASSWORD } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in/i }));
    expect(await screen.findByRole('heading', { name: /verify it/i }, { timeout: 5000 })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /verify and continue/i }));
    // Lands on the page it first asked for, inside the shell
    expect(await screen.findByRole('heading', { level: 1, name: 'Cloud security' }, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeTruthy();
    // A client admin never sees staff-only modules
    expect(screen.queryByRole('link', { name: /audit log/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /priya shah/i }));
    await act(async () => { fireEvent.click(screen.getByRole('menuitem', { name: /sign out/i })); });
    await waitFor(() => expect(screen.getByRole('heading', { name: /sign in to/i })).toBeTruthy(), { timeout: 5000 });
  });

  it('shows an error and stays on sign-in for a wrong password', async () => {
    app('/login');
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: DEMO_USERS[0]!.email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'nope' } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/do not match/);
  });
});

describe('demo data and rules', () => {
  it('SHA-256 matches the published test vectors', () => {
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('links every finding to an asset of the same client, with unique ids', () => {
    expect(new Set(SEED.FINDINGS.map((f) => f.id)).size).toBe(SEED.FINDINGS.length);
    for (const f of SEED.FINDINGS) expect(SEED.ASSETS.find((a) => a.id === f.assetId)?.clientId).toBe(f.clientId);
    expect(SEED.FINDINGS.length).toBeGreaterThan(60);
    for (const p of ['aws', 'azure', 'gcp', 'oci', 'alibaba']) expect(SEED.CLOUD_ACCOUNTS.some((a) => a.provider === p), p).toBe(true);
  });
  it('detects any change to the audit chain', () => {
    const chain = SEED.buildAudit();
    expect(verifyChain(chain).ok).toBe(true);
    const tampered = chain.map((e, i) => (i === 3 ? { ...e, actor: 'Someone else' } : e));
    expect(verifyChain(tampered)).toEqual({ ok: false, brokenAt: 4 });
  });
});

describe('signed-in demo', () => {
  const signIn = async (email: string) => {
    render(<MemoryRouter initialEntries={['/app']}><AuthProviderRoot><AppRoutes /></AuthProviderRoot></MemoryRouter>);
    await screen.findByRole('heading', { name: /sign in to/i });
    fireEvent.change(screen.getByLabelText('Work email'), { target: { value: email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: DEMO_PASSWORD } });
    fireEvent.click(screen.getByRole('button', { name: /^sign in/i }));
    fireEvent.change(await screen.findByLabelText('Verification code', {}, { timeout: 5000 }), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /verify and continue/i }));
    await screen.findByRole('heading', { level: 1, name: /good (morning|afternoon|evening)/i }, { timeout: 5000 });
  };
  it('shows a client user only their own organisation and no client switcher', async () => {
    await signIn(DEMO_USERS[2]!.email);
    expect(screen.queryByRole('combobox', { name: 'Client' })).toBeNull();
    expect(screen.getAllByText('Example Retail').length).toBeGreaterThan(0);
    expect(screen.queryByText('Northwind Health')).toBeNull();
  });
  it('lets staff switch between clients', async () => {
    await signIn(DEMO_USERS[0]!.email);
    const sw = screen.getByRole('combobox', { name: 'Client' });
    fireEvent.change(sw, { target: { value: 'c2' } });
    expect((sw as HTMLSelectElement).value).toBe('c2');
  });
});
