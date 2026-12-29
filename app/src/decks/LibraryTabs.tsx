/** Decks, Meta and Cards are one place in the menu: these three links, on those three pages only. */
import { Link } from '../router.tsx';

const TABS = [
  { id: 'decks', to: '/decks', label: 'Decks' },
  { id: 'meta', to: '/meta', label: 'Meta' },
  { id: 'cards', to: '/cards', label: 'Cards' },
] as const;

/** The page's own `h1` stays beside it, for screen readers. */
export const LibraryTabs = ({ current }: { current: (typeof TABS)[number]['id'] }) => (
  <nav className="lib-tabs" aria-label="Library">
    {TABS.map((t) => (
      <Link key={t.id} to={t.to} aria-current={t.id === current ? 'page' : undefined}>
        {t.label}
      </Link>
    ))}
  </nav>
);
