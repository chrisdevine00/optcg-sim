import { lazy, Suspense, useState } from 'react';
import { manifest } from '@optcg/cards/browser';
import { Link, navigate } from '../router.tsx';
import {
  loadProgress,
  loadWelcome,
  saveWelcome,
  STEP_COUNT,
  type Welcome,
} from '../tutorial/progress.ts';
import { OfflineLine } from '../shell/OfflineLine.tsx';

// The main deck reads the deck lists, the saved games and the Leader's card: fetched after the
// first paint.
const MainDeckCard = lazy(() => import('../decks/MainDeckCard.tsx'));

/** The rest of the app, as printed zones under the deck: a name each, no sentence (DESIGN.md). */
const MORE: { to: string; label: string }[] = [
  { to: '/train', label: 'Train' },
  { to: '/sealed', label: 'Sealed event' },
  { to: '/watch', label: 'Watch the AI' },
  { to: '/drills', label: 'Drills' },
  { to: '/meta', label: 'Meta' },
  { to: '/rules', label: 'Rules' },
];

export function Home() {
  // The welcome question (flows F1): asked until it is answered; a finished tutorial ends it.
  const [welcome, setWelcome] = useState<Welcome | null>(loadWelcome);
  const progress = loadProgress();

  const answer = (w: Welcome, to?: string) => {
    saveWelcome(w);
    setWelcome(w);
    if (to) navigate(to);
  };

  // First run (owner, 2026-12-09): only the question until it is answered.
  if (welcome === null && !progress)
    return (
      <main className="page home home-first" id="main">
        <h1 className="sr-only">OPTCG Sim</h1>
        <section className="welcome" aria-labelledby="welcome-q" data-testid="welcome">
          <h2 id="welcome-q">Have you played One Piece Card Game before?</h2>
          <div className="choices">
            <button
              type="button"
              className="btn primary choice"
              onClick={() => answer('know-rules', '/play?opp=pirate')}
            >
              I know the rules: start a game
              <span className="sub">Your main deck against Kaido, Pirate AI.</span>
            </button>
            <button
              type="button"
              className="btn choice"
              onClick={() => answer('new', '/tutorial?restart=1')}
            >
              I’m new: teach me
              <span className="sub">About 20 minutes. You can leave and come back.</span>
            </button>
          </div>
          <p>
            <button type="button" className="linklike" onClick={() => answer('look-around')}>
              Just look around
            </button>
          </p>
        </section>
      </main>
    );

  return (
    <main className="page home" id="main">
      <h1 className="sr-only">OPTCG Sim</h1>
      {/* The space is held while the deck loads, so nothing below it moves. */}
      <div className="home-main-slot">
        <Suspense fallback={null}>
          <MainDeckCard />
        </Suspense>
      </div>
      {progress ? (
        <p className="home-tutorial">
          <Link to="/tutorial" className="btn" data-testid="continue-tutorial">
            Continue the tutorial (step {progress.step + 1} of {STEP_COUNT})
          </Link>{' '}
          <Link to="/tutorial?restart=1">Start the tutorial again</Link>
        </p>
      ) : (
        welcome !== 'tutorial-done' && (
          <p className="home-tutorial">
            <Link to="/tutorial?restart=1">Learn the game: the tutorial</Link>
          </p>
        )
      )}
      <nav className="home-more" aria-label="More to do">
        {MORE.map((m) => (
          <Link key={m.to} to={m.to}>
            {m.label}
          </Link>
        ))}
        <Link to="/cards">Browse {manifest.cardCount.toLocaleString('en-US')} cards</Link>
      </nav>
      <OfflineLine />
      <p className="muted small home-data">
        Card data from optcgapi.com, through {manifest.newestSet}; {manifest.verifiedCount} cards
        verified by hand.
      </p>
    </main>
  );
}
