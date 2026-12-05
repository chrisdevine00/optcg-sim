/**
 * Home's "Your main deck" (owner, 2026-12-04): the deck's name, the record with it and the next
 * matchup to play. Fetched after Home paints (it reads the deck lists and the saved games, which
 * the first screen must not carry).
 */
import { useEffect, useMemo, useState } from 'react';
import { deckById } from '../play/setup/decks.ts';
import { Link } from '../router.tsx';
import { getStore } from '../store/index.ts';
import { settleStore } from '../store/open.ts';
import { useStoreReady } from '../store/ready.ts';
import type { GameMeta } from '../store/types.ts';
import {
  nextUp,
  opponents,
  played,
  playHref,
  records,
  recordWords,
  total,
} from '../train/model.ts';
import { DEFAULT_MAIN, useMainDeck } from './mainDeck.ts';
import { deckTitle } from './names.ts';
import { trainingDeck } from './training.ts';

export default function MainDeckCard() {
  const id = useMainDeck();
  // A stored deck that is gone (a meta list that rotated out) falls back to the built-in one.
  const deck = deckById(id) ?? deckById(DEFAULT_MAIN);
  const training = deck ? trainingDeck(deck.id) : undefined;
  const [games, setGames] = useState<{ meta: GameMeta }[] | null>(null);
  const storeReady = useStoreReady();
  useEffect(() => {
    if (!storeReady) return;
    let alive = true;
    void (async () => {
      try {
        await settleStore();
        const list = await getStore().listGames();
        if (alive) setGames(list);
      } catch {
        if (alive) setGames([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [storeReady]);

  const recs = useMemo(() => records(games ?? [], deck?.id ?? ''), [games, deck]);
  const next = useMemo(
    () => (training ? nextUp(opponents(training), recs) : undefined),
    [training, recs],
  );
  if (!deck) return null;
  const slug = deck.id.replace(/^training:/, '');
  return (
    <section className="home-main" aria-labelledby="home-main-h" data-testid="home-main">
      <p className="home-main-kicker" id="home-main-h">
        Your main deck
      </p>
      <p className="home-main-name">{deckTitle(deck)}</p>
      <p className="home-main-rec" data-testid="home-main-record">
        {games === null ? 'Reading your games…' : recordWords(total(recs))}
        {next && games !== null && (
          <>
            {' · '}next up: {next.name}
          </>
        )}
      </p>
      <p className="home-main-actions">
        {training ? (
          <>
            <Link className="btn primary" to={`/train/${slug}`}>
              Train this deck
            </Link>{' '}
            {next && (
              <Link
                className="btn"
                to={playHref(training, next, 'pirate', played(recs.get(next.archetypeId)))}
              >
                Play {next.name} now
              </Link>
            )}
          </>
        ) : (
          <Link className="btn primary" to={`/play?p1=${encodeURIComponent(deck.id)}`}>
            Play this deck
          </Link>
        )}{' '}
        <Link to="/settings#set-main">Change it</Link>
      </p>
    </section>
  );
}
