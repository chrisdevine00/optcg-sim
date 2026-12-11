/**
 * Home under a look (slice 7): the reference screen the three directions are compared on. One
 * structure, laid out and dressed by `looks.css`. Play leads (D7); the main deck's Leader is the art.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import { DEFAULT_MAIN, useMainDeck } from '../decks/mainDeck.ts';
import { deckTitle } from '../decks/names.ts';
import { trainingDeck } from '../decks/training.ts';
import { deckById, loadCards } from '../play/setup/decks.ts';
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

const MORE: { to: string; label: string }[] = [
  { to: '/train', label: 'Train' },
  { to: '/sealed', label: 'Sealed' },
  { to: '/watch', label: 'Watch the AI' },
  { to: '/drills', label: 'Drills' },
  { to: '/meta', label: 'Meta' },
];

export default function LookHome() {
  const id = useMainDeck();
  const deck = deckById(id) ?? deckById(DEFAULT_MAIN);
  const training = deck ? trainingDeck(deck.id) : undefined;
  const [leader, setLeader] = useState<Card>();
  const [games, setGames] = useState<{ meta: GameMeta }[] | null>(null);
  const storeReady = useStoreReady();
  const leaderId = deck?.leader;

  useEffect(() => {
    if (!leaderId) return;
    let alive = true;
    void loadCards([leaderId]).then((m) => alive && setLeader(m.get(leaderId)));
    return () => {
      alive = false;
    };
  }, [leaderId]);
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
  const play =
    training && next
      ? playHref(training, next, 'pirate', played(recs.get(next.archetypeId)))
      : deck
        ? `/play?p1=${encodeURIComponent(deck.id)}`
        : '/play';

  return (
    <main className="page lh" id="main">
      <div className="lh-art" aria-hidden="true">
        <div className="lh-card">{leader && <CardFace card={leader} plates={false} />}</div>
      </div>
      <div className="lh-copy">
        <h1>OPTCG Sim</h1>
        {deck && <p className="lh-deck">{deckTitle(deck)}</p>}
        <p className="lh-rec">{games === null ? ' ' : recordWords(total(recs))}</p>
        <p className="lh-go">
          <Link to={play} className="btn primary lh-play">
            {next ? `Play ${next.name}` : 'Play'}
          </Link>
          <Link to="/play" className="btn">
            Choose a game
          </Link>
        </p>
      </div>
      <nav className="lh-more" aria-label="More">
        {MORE.map((m) => (
          <Link key={m.to} to={m.to}>
            {m.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
