import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AuthProviderRoot, RequireAuth } from './auth/AuthContext';
import { AppShell } from './layout/AppShell';
import { StoreProvider } from './data/store';
import { FeaturePage, NotFoundPage } from './pages/AppPages';
import { ReportView } from './screens/compliance';
import { DashboardScreen } from './screens/overview';
import { ToastProvider } from './ui/ui';
import { LoginPage } from './pages/LoginPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

/**
 * Links from the public website's Login page (/auth/sso/google, /auth/password/forgot?email=, /?email=)
 * open the matching step of the sign-in page.
 */
function Handoff({ kind }: { kind: 'sso' | 'forgot' | 'home' }) {
  const { provider } = useParams();
  const q = new URLSearchParams(useLocation().search);
  const email = q.get('email');
  if (kind === 'home' && !email) return <Navigate to="/app" replace />;
  const next = new URLSearchParams();
  if (email) next.set('email', email);
  if (kind === 'sso') next.set('sso', provider ?? 'saml');
  if (kind === 'forgot') next.set('step', 'forgot');
  return <Navigate to={`/login?${next.toString()}`} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Handoff kind="home" />} />
      <Route path="/auth/sso" element={<Handoff kind="sso" />} />
      <Route path="/auth/sso/:provider" element={<Handoff kind="sso" />} />
      <Route path="/auth/password/forgot" element={<Handoff kind="forgot" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/app" element={<RequireAuth><StoreProvider><ToastProvider><AppShell /></ToastProvider></StoreProvider></RequireAuth>}>
        <Route index element={<DashboardScreen />} />
        <Route path="reports/:reportId" element={<ReportView />} />
        <Route path=":featureId" element={<FeaturePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
      <AuthProviderRoot><AppRoutes /></AuthProviderRoot>
    </BrowserRouter>
  );
}
