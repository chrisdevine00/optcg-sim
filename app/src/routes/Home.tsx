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

// The main deck's card reads the deck lists and saved games: fetched after the first paint.
const MainDeckCard = lazy(() => import('../decks/MainDeckCard.tsx'));

/** Where to go next, beyond the two buttons: the parts of the app a new visitor would not guess. */
const WHERE: { to: string; title: string; text: string }[] = [
  {
    to: '/train',
    title: 'Train for a tournament',
    text: 'Your lists against today’s most-played ones, with a plan and a record for each.',
  },
  {
    to: '/sealed',
    title: 'Open packs: a sealed event',
    text: 'Six OP-18 packs, a 40-card deck from what you open, three rounds against the AI.',
  },
  {
    to: '/watch',
    title: 'Watch the AI play',
    text: 'Two decks, the AI on both sides, and its reason for every move. Flag what looks wrong.',
  },
  {
    to: '/drills',
    title: 'Practise one skill',
    text: 'Mulligans, lethal, Counter or take it, and where the DON!! goes: short, scored rounds.',
  },
  {
    to: '/meta',
    title: 'See what wins right now',
    text: 'The lists that place, a guide for each, and how they match up.',
  },
  {
    to: '/rules',
    title: 'Check a rule',
    text: 'The rules in plain words, each with its number and a position that shows it.',
  },
];

export function Home() {
  // The welcome question (flows F1): asked until it is answered; a finished tutorial ends it.
  const [welcome, setWelcome] = useState<Welcome | null>(loadWelcome);
  const progress = loadProgress();

  const answer = (w: Welcome, to: string) => {
    saveWelcome(w);
    setWelcome(w);
    navigate(to);
  };

  return (
    <main className="page home" id="main">
      {/* Decoration: three face-down cards, fanned (the card backs of art/cardBacks.ts). */}
      <div className="home-art" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <h1>OPTCG Sim</h1>
      <p className="lede">
        A One Piece Card Game practice simulator and strategy teacher. Play a full game against the
        Warlord, Emperor, Pirate or Rookie AI, or a friend at the same device, or browse every
        English card.
      </p>
      <OfflineLine />
      {progress && (
        <p className="home-actions">
          <Link to="/tutorial" className="btn primary" data-testid="continue-tutorial">
            Continue the tutorial (step {progress.step + 1} of {STEP_COUNT})
          </Link>{' '}
          <Link to="/tutorial?restart=1" className="btn">
            Start the tutorial again
          </Link>
        </p>
      )}
      {welcome === null && !progress && (
        <section className="welcome" aria-labelledby="welcome-q" data-testid="welcome">
          <h2 id="welcome-q">Have you played One Piece Card Game before?</h2>
          <div className="choices">
            <button
              type="button"
              className="btn primary choice"
              onClick={() => answer('know-rules', '/play?opp=pirate')}
            >
              I know the rules: start a game
              <span className="sub">
                Your main deck against Kaido, Pirate AI. Change anything first if you like.
              </span>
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
            <Link to="/cards">Just look around</Link>
          </p>
        </section>
      )}
      <p className="home-actions">
        <Link to="/play" className="btn primary">
          Play a game
        </Link>{' '}
        <Link to="/cards" className="btn">
          Browse {manifest.cardCount.toLocaleString('en-US')} cards
        </Link>
        {welcome !== 'tutorial-done' && !progress && welcome !== null && (
          <>
            {' '}
            <Link to="/tutorial?restart=1" className="btn">
              Learn the game: the tutorial
            </Link>
          </>
        )}
      </p>
      {/* The space is held while the card loads, so nothing below it moves. */}
      <div className="home-main-slot">
        <Suspense fallback={null}>
          <MainDeckCard />
        </Suspense>
      </div>
      <ul className="home-tiles">
        {WHERE.map((w) => (
          <li key={w.to}>
            <Link to={w.to}>{w.title}</Link>
            <span>{w.text}</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Card data from optcgapi.com, through {manifest.newestSet}; {manifest.verifiedCount} cards
        verified by hand.
      </p>
    </main>
  );
}
