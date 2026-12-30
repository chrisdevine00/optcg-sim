/**
 * `/train/<deck>/<opponent Leader>` (owner, 2026-12-04: "dedicated training for that deck and its
 * matchups"): one matchup of one training deck. The plan, what changes for this exact list, the
 * cards to know (each opens the inspector), the deck's opening-hand advice, the opponent's lists
 * (each with a preview), the record and recent games with their reviews, the drills, and Play.
 */
import type { Card } from '@optcg/cards';
import { useEffect, useMemo, useRef, useState } from 'react';
import { InDeck, Inspector } from '../cards/Inspector.tsx';
import { deckTitle } from '../decks/names.ts';
import { PreviewButton } from '../decks/PreviewButton.tsx';
import { trainingSpec, type TrainingDeck } from '../decks/training.ts';
import { Spans } from '../meta/GuideRoute.tsx';
import { loadGuides, spansText } from '../meta/guides.ts';
import type { Guide, GuideBlock } from '../meta/types.ts';
import { DECKS, loadCards } from '../play/setup/decks.ts';
import { Link } from '../router.tsx';
import { getStore } from '../store/index.ts';
import { settleStore } from '../store/open.ts';
import { useStoreReady } from '../store/ready.ts';
import type { GameSummary } from '../store/types.ts';
import {
  cardIdsIn,
  counts,
  opponentByLeader,
  planCardsNotInList,
  planSpans,
  played,
  playHref,
  records,
  recordWords,
  type Tier,
} from './model.ts';
import { listNote } from './plans.ts';

const DRILLS: { slug: string; label: string; board: boolean }[] = [
  { slug: 'mulligan', label: 'Opening hands from this list', board: false },
  { slug: 'counter', label: 'Counter or take it', board: true },
  { slug: 'don', label: 'DON!! allocation', board: true },
  { slug: 'lethal', label: 'Lethal puzzles', board: true },
];
const RESULT: Record<string, string> = { won: 'Won', lost: 'Lost', draw: 'Drawn' };

export function Matchup({
  deck,
  opponentLeader,
  path,
  tier,
}: {
  deck: TrainingDeck;
  opponentLeader: string;
  path: string;
  tier: Tier;
}) {
  const slug = deck.id.replace(/^training:/, '');
  const opp = opponentByLeader(deck, opponentLeader);
  const oppName = opp?.name;
  const [guides, setGuides] = useState<Guide[]>([]);
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [cards, setCards] = useState<ReadonlyMap<string, Card>>(new Map());
  const [open, setOpen] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const storeReady = useStoreReady();

  const spans = useMemo(
    () => planSpans(guides, deck, opponentLeader),
    [guides, deck, opponentLeader],
  );
  const note = listNote(deck.id, opponentLeader);
  const mine = useMemo(() => new Set(deck.main.map(([, id]) => id)), [deck]);
  // The cards the plan and the note name, the opponent's Leader first.
  const named = useMemo(
    () => [
      ...new Set([opponentLeader, ...cardIdsIn(`${spans ? spansText(spans) : ''} ${note ?? ''}`)]),
    ],
    [opponentLeader, spans, note],
  );
  const missing = spans && !note ? planCardsNotInList(spansText(spans), deck) : [];

  useEffect(() => {
    document.title = `${deck.name} against ${oppName ?? opponentLeader} · Train · OPTCG Sim`;
    // Once per matchup: a later re-render (cards or games arriving) must not take the focus back.
    document.getElementById('page-title')?.focus();
  }, [deck, oppName, opponentLeader]);
  useEffect(() => {
    let alive = true;
    void loadGuides().then((g) => alive && setGuides(g));
    return () => {
      alive = false;
    };
  }, []);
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
    let alive = true;
    const spec = trainingSpec(deck);
    void loadCards([spec.leader, ...spec.main, ...named])
      .then((m) => alive && setCards(m))
      .catch(() => undefined); // the cards then show as numbers
    return () => {
      alive = false;
    };
  }, [deck, named]);

  if (!opp)
    return (
      <main className="page train" id="main" aria-labelledby="page-title" data-path={path}>
        <h1 id="page-title" tabIndex={-1}>
          That matchup does not exist
        </h1>
        <p>
          <Link to={`/train/${slug}`}>Back to {deck.name}</Link>
        </p>
      </main>
    );

  const rec = records(games ?? [], deck.id).get(opp.archetypeId);
  const recent = (games ?? [])
    .filter((g) => counts(g.meta, deck.id) && g.meta.opponentArchetype === opp.archetypeId)
    .slice(0, 5);
  const theirLists = DECKS.filter((d) => d.archetype === opp.archetypeId);
  const mulligan = guides
    .find((g) => g.leaderId === deck.leader)
    ?.sections.find((s) => s.id === 'mulligan');
  const keep = mulligan?.blocks.find(
    (b): b is Extract<GuideBlock, { kind: 'list' }> => b.kind === 'list',
  );
  const nameOf = (id: string) => cards.get(id)?.name ?? id;
  const shown = open ? cards.get(open) : undefined;
  const copies = deck.main.reduce((n, [k, id]) => (id === open ? n + k : n), 0);
  const toCard = (d: number) => {
    const id = named[named.indexOf(open ?? '') + d];
    return open && id && cards.has(id) ? () => setOpen(id) : undefined;
  };
  const arch = encodeURIComponent(deck.archetypeId);

  return (
    <main
      className="page train"
      id="main"
      aria-labelledby="page-title"
      data-path={path}
      aria-busy={games === null || undefined}
    >
      <p className="subtle">
        <Link to="/train">All training decks</Link> · <Link to={`/train/${slug}`}>{deck.name}</Link>
      </p>
      <h1 id="page-title" tabIndex={-1}>
        {deck.name} against {opp.name}
      </h1>
      <p className="train-opp-head">
        <span className="subtle">{opp.leaderId}</span>
        {opp.hard && <span className="chip warning">Hard matchup</span>}
        <span className="chip">
          {opp.extra ? 'No top-8 results counted' : `${opp.share}% of the meta`}
        </span>
        {opp.mirror && <span className="chip">Mirror</span>}
        {opp.pending && <span className="chip warning">No guide yet</span>}
      </p>

      <section aria-labelledby="mu-plan">
        <h2 id="mu-plan">The plan</h2>
        <p className="train-plan" data-testid="mu-plan">
          {spans ? <Spans spans={spans} /> : <span className="subtle">No plan written yet.</span>}
        </p>
        {note && (
          <p className="train-note" data-testid="mu-note">
            <b>With this list:</b> {note} <span className="meta-infer">our reasoning</span>
          </p>
        )}
        {missing.length > 0 && (
          <p className="train-missing">
            This list does not run {missing.map((id) => `${nameOf(id)} (${id})`).join(', ')}, which
            the plan names: it was written for the tournament lists.
          </p>
        )}
      </section>

      <section aria-labelledby="mu-cards">
        <h2 id="mu-cards">Cards to know</h2>
        <p className="subtle">The cards the plan names. Press one to read it.</p>
        <ul className="train-cards">
          {named.map((id) => (
            <li key={id}>
              <button
                type="button"
                className="btn small"
                disabled={!cards.get(id)}
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setOpen(id);
                }}
              >
                {nameOf(id)} <span className="subtle">{id}</span>
              </button>
              <span className="subtle small">
                {id === opp.leaderId ? 'their Leader' : mine.has(id) ? 'in your list' : ''}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mu-open">
        <h2 id="mu-open">Your opening hand</h2>
        {keep ? (
          <ul className="train-keep">
            {keep.items.map((item, i) => (
              <li key={i}>
                <Spans spans={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="subtle">The guide’s keep rule loads with the page.</p>
        )}
        <p className="subtle">
          The keep rule is the deck’s own: it does not change with the opponent.
        </p>
      </section>

      <section aria-labelledby="mu-practice">
        <h2 id="mu-practice">Practice this matchup</h2>
        <ul className="train-links">
          {DRILLS.map((d) => (
            <li key={d.slug}>
              <Link
                to={
                  d.board
                    ? `/drills/${d.slug}?archetype=${arch}&vs=${opp.leaderId}`
                    : `/drills/${d.slug}?archetype=${arch}&deck=${encodeURIComponent(deck.id)}`
                }
              >
                {d.label}
              </Link>
              {d.board && (
                <span className="subtle">
                  {' '}
                  (positions against {opp.name}, when the bank has any)
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mu-lists">
        <h2 id="mu-lists">Their lists</h2>
        <ul className="train-their">
          {theirLists.map((d, i) => (
            <li key={d.id}>
              <span>
                <b>{deckTitle(d)}</b> <span className="subtle">{d.source}</span>
              </span>
              <PreviewButton deck={d} />
              <Link
                className="btn small"
                to={`/play?p1=${encodeURIComponent(deck.id)}&p2=${encodeURIComponent(d.id)}&opp=${tier}&start=1`}
              >
                Play
                <span className="sr-only">
                  {' '}
                  against {deckTitle(d)}, list {i + 1}
                </span>
              </Link>
              <Link
                className="btn small"
                to={`/watch?a=${encodeURIComponent(deck.id)}&b=${encodeURIComponent(d.id)}&start=1`}
              >
                Watch the AI
                <span className="sr-only">
                  {' '}
                  play {deckTitle(deck)} against {deckTitle(d)}, list {i + 1}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mu-record">
        <h2 id="mu-record">Your record</h2>
        <p data-testid="mu-record">
          <b>{recordWords(rec)}</b>
        </p>
        {recent.length > 0 && (
          <ul className="train-recent">
            {recent.map((g) => (
              <li key={g.id}>
                <Link to={`/reviews/${encodeURIComponent(g.id)}`}>
                  {RESULT[g.meta.result] ?? g.meta.result} in {g.meta.turns} turns, {g.meta.tier} AI
                  <span className="sr-only">: open the review</span>
                </Link>{' '}
                <span className="subtle">
                  {new Date(g.meta.endedAt).toISOString().slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p>
          <Link className="btn primary" to={playHref(deck, opp, tier, played(rec))}>
            Play this matchup
          </Link>{' '}
          {!opp.pending && <Link to={`/meta/${opp.leaderId}`}>Their guide</Link>}
        </p>
      </section>

      {shown && (
        <Inspector
          card={shown}
          slot={copies > 0 && <InDeck n={copies} whose="your deck" />}
          onPrev={toCard(-1)}
          onNext={toCard(1)}
          onClose={() => {
            setOpen(null);
            opener.current?.focus();
          }}
        />
      )}
    </main>
  );
}
