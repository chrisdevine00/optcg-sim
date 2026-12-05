/**
 * `/train` and `/train/<deck>` (owner, 2026-11-30): "here are some decks I plan on playing and want
 * to get good with". One training deck at a time: its list, the practice built for its archetype
 * (guide, mulligan trainer, drills), and the decks it has to face in today's meta, biggest share
 * first, each with a plan, a Play button and the record so far with this deck.
 *
 * Everything is derived (`model.ts`): the opponents from the meta file, the plans from the deck's
 * archetype guide, the records from the games saved in this browser.
 */
import type { Card } from '@optcg/cards';
import { useEffect, useMemo, useState } from 'react';
import { createDeck } from '../decks/store.ts';
import { TRAINING_DECKS, trainingSpec, type TrainingDeck } from '../decks/training.ts';
import { Spans } from '../meta/GuideRoute.tsx';
import { loadGuides, spansText } from '../meta/guides.ts';
import type { Guide } from '../meta/types.ts';
import { MainDeckButton } from '../decks/MainDeckControls.tsx';
import { useMainDeck } from '../decks/mainDeck.ts';
import { PreviewButton } from '../decks/PreviewButton.tsx';
import { deckById, loadCards } from '../play/setup/decks.ts';
import { Link, navigate } from '../router.tsx';
import { getStore } from '../store/index.ts';
import { settleStore } from '../store/open.ts';
import { useStoreReady } from '../store/ready.ts';
import type { GameMeta } from '../store/types.ts';
import {
  TIERS,
  archetypeCardIds,
  metaAsOf,
  nextUp,
  opponents,
  planCardsNotInList,
  planSpans,
  playHref,
  played,
  recordWords,
  records,
  total,
  type Tier,
} from './model.ts';
import { Matchup } from './Matchup.tsx';
import { listNote } from './plans.ts';
import './train.css';

const TIER_KEY = 'optcg.train.tier';
const slugOf = (d: TrainingDeck) => d.id.replace(/^training:/, '');
const DRILLS: { slug: string; label: string }[] = [
  { slug: 'mulligan', label: 'Mulligan trainer' },
  { slug: 'counter', label: 'Counter or take it' },
  { slug: 'don', label: 'DON!! allocation' },
  { slug: 'lethal', label: 'Lethal puzzles' },
];

function readTier(): Tier {
  try {
    const v = window.localStorage.getItem(TIER_KEY);
    if (TIERS.some((t) => t.v === v)) return v as Tier;
  } catch {
    /* blocked storage: the default */
  }
  return 'pirate';
}

export default function TrainRoute({ path }: { path: string }) {
  const slug = path.replace(/\/+$/, '').split('/').filter(Boolean)[1] ?? '';
  const deck = TRAINING_DECKS.find((d) => slugOf(d) === slug) ?? null;
  const [guides, setGuides] = useState<Guide[]>([]);
  const [games, setGames] = useState<{ meta: GameMeta }[] | null>(null);
  const [cards, setCards] = useState<ReadonlyMap<string, Card>>(new Map());
  const [tier, setTier] = useState<Tier>(() =>
    typeof window === 'undefined' ? 'pirate' : readTier(),
  );
  const storeReady = useStoreReady();
  const main = useMainDeck();
  // The main deck first; the others in the file's order.
  const listed = [...TRAINING_DECKS].sort((a, b) => Number(b.id === main) - Number(a.id === main));

  useEffect(() => {
    document.title = `${deck ? `${deck.name} · ` : ''}Train · OPTCG Sim`;
    document.getElementById('page-title')?.focus();
  }, [deck]);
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
        if (alive) setGames([]); // a store that cannot be read counts as no games
      }
    })();
    return () => {
      alive = false;
    };
  }, [storeReady]);
  useEffect(() => {
    if (!deck) return;
    let alive = true;
    const spec = trainingSpec(deck);
    void loadCards([spec.leader, ...spec.main, ...archetypeCardIds(deck)])
      .then((m) => alive && setCards(m))
      .catch(() => undefined); // the list then shows card numbers only
    return () => {
      alive = false;
    };
  }, [deck]);

  const opps = useMemo(() => (deck ? opponents(deck) : []), [deck]);
  const recs = useMemo(() => records(games ?? [], deck?.id ?? ''), [games, deck]);
  const next = useMemo(() => nextUp(opps, recs), [opps, recs]);
  const sum = total(recs);
  const nameOf = (id: string) => cards.get(id)?.name ?? id;

  const versus = path.replace(/\/+$/, '').split('/').filter(Boolean)[2];
  if (deck && versus)
    return <Matchup deck={deck} opponentLeader={versus} path={path} tier={tier} />;

  if (!deck)
    return (
      <main className="page train" id="main" aria-labelledby="page-title" data-path={path}>
        <h1 id="page-title" tabIndex={-1}>
          Train a deck
        </h1>
        <p className="lede">
          The decks you plan to play, each lined up against the decks it has to face in today’s
          meta. Pick one.
        </p>
        <ul className="train-decks">
          {listed.map((d) => (
            <li key={d.id}>
              <Link className="train-deck" to={`/train/${slugOf(d)}`}>
                <b>
                  {d.name}
                  {d.id === main && <span className="chip train-main">Main deck</span>}
                </b>
                <span className="subtle">
                  {d.leader} · {d.note}
                </span>
              </Link>
              <PreviewButton deck={deckById(d.id)} />
            </li>
          ))}
        </ul>
      </main>
    );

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
        <Link to="/train">All training decks</Link>
      </p>
      <h1 id="page-title" tabIndex={-1}>
        {deck.name}
      </h1>
      <p className="lede">{deck.from}</p>
      <p className="subtle">
        {deck.note}{' '}
        {deck.url && (
          <a href={deck.url} target="_blank" rel="noreferrer">
            Source decklist
          </a>
        )}
      </p>

      <p className="train-list">
        <PreviewButton deck={deckById(deck.id)} label="Preview the list" className="btn" />{' '}
        <MainDeckButton deckId={deck.id} />{' '}
        <button
          type="button"
          className="btn"
          onClick={() => {
            const spec = trainingSpec(deck);
            const made = createDeck({
              name: `${deck.name} (copy)`,
              leader: spec.leader,
              main: spec.main,
            });
            navigate(`/decks/${made.id.replace(/^saved:/, '')}`);
          }}
        >
          Edit a copy in the deck builder
        </button>
      </p>

      <section aria-labelledby="train-practice">
        <h2 id="train-practice">The training path</h2>
        <ol className="train-path">
          <li>
            <b>Learn the deck.</b> <Link to={`/meta/${deck.leader}`}>Read the archetype guide</Link>
            : the game plan by turn and the mulligan rule.
          </li>
          <li>
            <b>Opening hands.</b>{' '}
            <Link to={`/drills/mulligan?archetype=${arch}&deck=${encodeURIComponent(deck.id)}`}>
              Mulligan trainer
            </Link>
            : keep or redraw, with hands dealt from this exact list.
          </li>
          <li>
            <b>The decisions that decide games.</b>{' '}
            {DRILLS.filter((d) => d.slug !== 'mulligan').map((d, i) => (
              <span key={d.slug}>
                {i > 0 && ', '}
                <Link to={`/drills/${d.slug}?archetype=${arch}`}>{d.label}</Link>
              </span>
            ))}
            .
          </li>
          <li data-testid="train-path-matchups">
            <b>The matchups.</b> {opps.filter((o) => played(recs.get(o.archetypeId)) > 0).length} of{' '}
            {opps.length} played. Each deck below has a plan, a matchup page and a record.
          </li>
        </ol>
      </section>

      <section aria-labelledby="train-gauntlet">
        <h2 id="train-gauntlet">The decks to beat</h2>
        <p className="subtle">
          Every deck in the meta counted to {metaAsOf()}, biggest share of top-8 finishes first. The
          plans come from this deck’s archetype guide. Your record counts finished games with this
          deck against the AI, in this browser; rewound games are left out.
        </p>
        <div className="train-bar">
          <label className="field">
            <span>Opponent AI</span>
            <select
              className="input"
              value={tier}
              onChange={(e) => {
                const v = e.target.value as Tier;
                setTier(v);
                try {
                  window.localStorage.setItem(TIER_KEY, v);
                } catch {
                  /* kept for this page only */
                }
              }}
            >
              {TIERS.map((t) => (
                <option key={t.v} value={t.v}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <p className="train-total" data-testid="train-total">
            <b>Overall:</b> {recordWords(sum)}
          </p>
          {next && (
            <Link
              className="btn primary"
              to={playHref(deck, next, tier, played(recs.get(next.archetypeId)))}
            >
              Play next: {next.name} ({next.leaderId})
            </Link>
          )}
        </div>
        <ol className="train-opps">
          {opps.map((o) => {
            const rec = recs.get(o.archetypeId);
            const plan = planSpans(guides, deck, o.leaderId);
            const note = listNote(deck.id, o.leaderId);
            // A note for this list says what to do without the card; otherwise the card is named.
            const missing = plan && !note ? planCardsNotInList(spansText(plan), deck) : [];
            return (
              <li key={o.archetypeId} className="train-opp" data-archetype={o.archetypeId}>
                <div className="train-opp-head">
                  <h3>
                    {o.name} <span className="subtle">{o.leaderId}</span>
                  </h3>
                  <span className="chip">{o.share}% of the meta</span>
                  {o.mirror && <span className="chip">Mirror</span>}
                  {o.pending && <span className="chip warning">No guide yet</span>}
                </div>
                <p className="train-plan">
                  {plan ? (
                    <Spans spans={plan} />
                  ) : (
                    <span className="subtle">
                      No plan written yet
                      {o.pending
                        ? ': this deck has no guide, and some of its cards may not be automated.'
                        : '.'}
                    </span>
                  )}
                </p>
                {note && (
                  <p className="train-note">
                    <b>With this list:</b> {note} <span className="meta-infer">our reasoning</span>
                  </p>
                )}
                {missing.length > 0 && (
                  <p className="train-missing">
                    This list does not run {missing.map((id) => `${nameOf(id)} (${id})`).join(', ')}
                    , which the plan names: it was written for the tournament lists.
                  </p>
                )}
                <div className="train-opp-foot">
                  <span className="train-rec" data-testid="train-record">
                    {recordWords(rec)}
                  </span>
                  <Link className="btn" to={playHref(deck, o, tier, played(rec))}>
                    Play
                    <span className="sr-only">
                      {' '}
                      against {o.name} ({o.leaderId})
                    </span>
                  </Link>
                  <Link to={`/train/${slugOf(deck)}/${o.leaderId}`}>
                    Matchup page
                    <span className="sr-only">
                      : {o.name} ({o.leaderId})
                    </span>
                  </Link>
                  {!o.pending && (
                    <Link to={`/meta/${o.leaderId}`}>
                      Their guide
                      <span className="sr-only">
                        : {o.name} ({o.leaderId})
                      </span>
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
