import { Link, usePath } from './router.tsx';

/**
 * The menu (design 2026-12-28): play, your decks, learning; your games and the settings on the right.
 * Everything else sits under one of them, and keeps it current.
 */
const NAV = [
  { to: '/', label: 'Play' },
  { to: '/decks', label: 'Decks' },
  { to: '/learn', label: 'Learn' },
  { to: '/reviews', label: 'My games' },
  { to: '/settings', label: 'Settings' },
];

const UNDER: Record<string, string[]> = {
  '/': ['/play', '/sealed', '/watch', '/friends'],
  '/decks': ['/meta', '/cards', '/train'],
  '/learn': ['/drills', '/rules', '/tutorial'],
  '/reviews': ['/progress'],
};

export const navItems = NAV;
export const isCurrent = (path: string, to: string): boolean =>
  [to, ...(UNDER[to] ?? [])].some((t) => path === t || (t !== '/' && path.startsWith(t + '/')));

const Gear = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="app-gear">
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8" />
    <circle cx="12" cy="12" r="6.6" />
  </svg>
);

export function Header() {
  const path = usePath();
  return (
    <header className="app-header">
      <Link to="/" className="wordmark">
        <span className="wordmark-mark" aria-hidden="true" />
        OPTCG Sim
      </Link>
      <nav aria-label="Main" className="app-nav">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            aria-current={isCurrent(path, n.to) ? 'page' : undefined}
            {...(n.to === '/settings'
              ? { 'aria-label': n.label, title: n.label, className: 'app-nav-gear' }
              : {})}
          >
            {n.to === '/settings' ? <Gear /> : n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
