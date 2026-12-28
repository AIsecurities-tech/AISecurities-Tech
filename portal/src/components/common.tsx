import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CONFIG } from '../config';

/** Logo: a shield holding a small AI network, same as the public website. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path className="lm-shield" d="M12 2.6 4.3 5.7v5.8c0 4.8 3.3 8.8 7.7 10 4.4-1.2 7.7-5.2 7.7-10V5.7z" />
        <path className="lm-links" d="M12 7.6 8.4 14.2h7.2zM12 7.6v4.4M8.4 14.2 12 12l3.6 2.2" />
        <circle className="lm-node" cx="12" cy="7.6" r="1.55" /><circle className="lm-node" cx="8.4" cy="14.2" r="1.55" /><circle className="lm-node" cx="15.6" cy="14.2" r="1.55" /><circle className="lm-core" cx="12" cy="12" r="1.2" />
      </svg>
    </span>
  );
}

export function Wordmark() {
  const [a, ...b] = CONFIG.brand.split('-');
  return <span className="wordmark">{a}{b.length > 0 && <em>-{b.join('-')}</em>}</span>;
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'));
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('portal-theme', theme); } catch { /* storage blocked */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const;
}

export function ThemeToggle() {
  const [theme, toggle] = useTheme();
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Theme">
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

/** Small label for demo-mode screens so nobody mistakes sample screens for live data. */
export const DemoBadge = () => (CONFIG.authMode === 'mock' ? <span className="demo-badge" title="UI template with demo sign-in">Demo mode</span> : null);
