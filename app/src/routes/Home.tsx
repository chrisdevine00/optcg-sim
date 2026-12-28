import { lazy, useState } from 'react';
import { navigate } from '../router.tsx';
import { loadProgress, loadWelcome, saveWelcome, type Welcome } from '../tutorial/progress.ts';

// The face-off reads the deck lists, the saved games and the Leaders' cards: fetched after the first
// paint.
const HomeFaceOff = lazy(() => import('../play/faceoff/HomeFaceOff.tsx'));

/** The home page: the first visit's one question, then the face-off (design 2026-12-28). */
export function Home() {
  // The welcome question (flows F1): asked until it is answered; a finished tutorial ends it.
  const [welcome, setWelcome] = useState<Welcome | null>(loadWelcome);
  const [newPlayer, setNewPlayer] = useState(false);

  const answer = (w: Welcome) => {
    saveWelcome(w);
    setWelcome(w);
  };

  if (welcome !== null || loadProgress()) return <HomeFaceOff newPlayer={newPlayer} />;
  return (
    <main className="home-first" id="main">
      <h1 className="sr-only">OPTCG Sim</h1>
      <section aria-labelledby="welcome-q" data-testid="welcome">
        <h2 id="welcome-q">Have you played before?</h2>
        <div className="home-first-answers">
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setNewPlayer(true);
              answer('know-rules');
            }}
          >
            Yes, start a game
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              answer('new');
              navigate('/tutorial?restart=1');
            }}
          >
            No, teach me
          </button>
        </div>
        <button type="button" className="linklike" onClick={() => answer('look-around')}>
          Just look around
        </button>
      </section>
    </main>
  );
}
