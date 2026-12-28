/**
 * `/reviews` (My games, and every game with `?all=1`) and `/reviews/:id` (a saved game's review, M8 WP6). A saved game is read from
 * the store with its card data loaded by id, then handed to `ReviewScreen`, which needs nothing from
 * the live game that made it. `/reviews/:id` is a full-screen route (it can open the board); History
 * is an ordinary page inside the app shell.
 */
import { useEffect, useRef, useState } from 'react';
import type { Card } from '@optcg/cards';
import { Footer } from '../../Footer.tsx';
import { Header } from '../../Header.tsx';
import { History } from '../../history/History.tsx';
import { MyGames } from '../../history/MyGames.tsx';
import { Link, navigate, useSearch } from '../../router.tsx';
import { focusHeading } from '../../shell/RouteFocus.tsx';
import { getStore, type StoredGame } from '../../store/index.ts';
import { settleStore } from '../../store/open.ts';
import { loadCards } from '../setup/decks.ts';
import { ReviewScreen } from './ReviewFlow.tsx';
import { cardIdsOf } from './restore.ts';

type Loaded =
  | { state: 'loading' }
  | { state: 'missing' }
  | { state: 'error'; message: string }
  | { state: 'ready'; game: StoredGame; cards: Map<string, Card> };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      {children}
      <Footer />
    </div>
  );
}

/** Also opened by a friend game's result screen, which then says where Back leads. */
export function Saved({
  id,
  backLabel = 'My games',
  onBack = () => navigate('/reviews'),
}: {
  id: string;
  backLabel?: string;
  onBack?: () => void;
}) {
  const [s, setS] = useState<Loaded>({ state: 'loading' });
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        await settleStore();
        const game = await getStore().getGame(id);
        if (!alive) return;
        if (!game) return setS({ state: 'missing' });
        const cards = await loadCards(cardIdsOf(game.record));
        if (alive) setS({ state: 'ready', game, cards });
      } catch (e) {
        if (alive) setS({ state: 'error', message: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);
  useEffect(() => {
    document.title = 'Game review · OPTCG Sim';
  }, []);

  if (s.state === 'ready')
    return (
      <ReviewScreen
        gameId={s.game.id}
        record={s.game.record}
        meta={s.game.meta}
        cards={s.cards}
        backLabel={backLabel}
        onBack={onBack}
        onHome={() => navigate('/')}
      />
    );
  return (
    <Shell>
      <main className="page" id="main" aria-busy={s.state === 'loading'}>
        <h1>Review</h1>
        {s.state === 'loading' && <p>Opening the review…</p>}
        {s.state === 'missing' && (
          <p>
            This game is not saved on this device. It may have been deleted.{' '}
            <Link to="/reviews">Back to My games</Link>
          </p>
        )}
        {s.state === 'error' && (
          <p>
            The game could not be opened: {s.message}. Nothing was changed.{' '}
            <Link to="/reviews">Back to My games</Link>
          </p>
        )}
      </main>
    </Shell>
  );
}

export default function ReviewsRoute({ path }: { path: string }) {
  const query = new URLSearchParams(useSearch());
  const every = query.has('all') || query.has('mode');
  // The two lists share an address, so going between them is no change of route.
  const was = useRef(every);
  useEffect(() => {
    if (was.current === every) return;
    was.current = every;
    focusHeading();
  }, [every]);
  if (path.startsWith('/reviews/'))
    return <Saved key={path} id={decodeURIComponent(path.slice('/reviews/'.length))} />;
  // The storage-full notice links straight to the list, to delete games.
  return every ? <History /> : <MyGames />;
}
