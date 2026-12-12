/**
 * Home's main deck (owner, 2026-12-04; rebuilt for slice 8, 2026-12-12): the deck leads the page.
 * Its Leader stands in a printed LEADER zone; one filled button plays the next matchup; the list
 * can be seen, a variation picked and a copy edited from here. Fetched after Home paints (it reads
 * the deck lists, the saved games and the Leader's card, which the first screen must not carry).
 */
import { useEffect, useMemo, useState } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import { deckById, loadCards } from '../play/setup/decks.ts';
import { Link, navigate } from '../router.tsx';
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
import { DEFAULT_MAIN, setMainDeck, useMainDeck } from './mainDeck.ts';
import { deckTitle } from './names.ts';
import { PreviewButton } from './PreviewButton.tsx';
import { createDeck } from './store.ts';
import { TRAINING_DECKS, trainingDeck } from './training.ts';

export default function MainDeckCard() {
  const id = useMainDeck();
  // A stored deck that is gone (a meta list that rotated out) falls back to the built-in one.
  const deck = deckById(id) ?? deckById(DEFAULT_MAIN);
  const training = deck ? trainingDeck(deck.id) : undefined;
  const [games, setGames] = useState<{ meta: GameMeta }[] | null>(null);
  const [leader, setLeader] = useState<Card>();
  const storeReady = useStoreReady();
  const leaderId = deck?.leader;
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
  useEffect(() => {
    if (!leaderId) return;
    let alive = true;
    void loadCards([leaderId]).then(
      (m) => alive && setLeader(m.get(leaderId)),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [leaderId]);

  const recs = useMemo(() => records(games ?? [], deck?.id ?? ''), [games, deck]);
  const next = useMemo(
    () => (training ? nextUp(opponents(training), recs) : undefined),
    [training, recs],
  );
  if (!deck) return null;
  const slug = deck.id.replace(/^training:/, '');
  // The other lists built on the same Leader: picking one makes it the main deck.
  const variations = training ? TRAINING_DECKS.filter((d) => d.leader === training.leader) : [];
  const saved = deck.id.startsWith('saved:');
  const edit = () => {
    if (saved) return navigate(`/decks/${deck.id.replace(/^saved:/, '')}`);
    const copy = createDeck({
      name: `${deckTitle(deck)} (copy)`,
      leader: deck.spec.leader,
      main: deck.spec.main,
    });
    navigate(`/decks/${copy.id}`);
  };
  return (
    <section className="home-main" aria-labelledby="home-main-h" data-testid="home-main">
      <div className="home-copy">
        <h2 className="home-main-name" id="home-main-h">
          {deckTitle(deck)}
        </h2>
        <p className="home-main-rec" data-testid="home-main-record">
          {games === null ? 'Reading your games…' : recordWords(total(recs))}
        </p>
        {variations.length > 1 && (
          <label className="home-variation">
            <span>Variation</span>
            <select
              className="input"
              name="home-variation"
              value={deck.id}
              onChange={(e) => setMainDeck(e.target.value)}
            >
              {variations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <p className="home-main-actions">
          {training && next ? (
            <Link
              className="btn primary home-play"
              to={playHref(training, next, 'pirate', played(recs.get(next.archetypeId)))}
            >
              Play against {next.name}
            </Link>
          ) : (
            <Link className="btn primary home-play" to={`/play?p1=${encodeURIComponent(deck.id)}`}>
              Play this deck
            </Link>
          )}
          {training && (
            <Link className="btn" to={`/train/${slug}`}>
              Train this deck
            </Link>
          )}
        </p>
        <p className="home-main-links">
          <PreviewButton deck={deck} label="See the list" className="linklike" />
          <button type="button" className="linklike" onClick={edit}>
            {saved ? 'Edit this deck' : 'Edit a copy'}
          </button>
          <Link to="/play">Choose another opponent</Link>
          <Link to="/settings#set-main">Change main deck</Link>
        </p>
      </div>
      <div className="home-leader" aria-hidden="true">
        <span className="home-leader-label">Leader</span>
        <div className="home-leader-card">
          {leader && <CardFace card={leader} plates={false} />}
        </div>
      </div>
    </section>
  );
}
