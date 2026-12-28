/**
 * `/train` and `/train/<deck>` (owner, 2026-11-30): "here are some decks I plan on playing and want
 * to get good with". One training deck at a time: its list, the practice built for its archetype
 * (guide, mulligan trainer, drills), and the decks it has to face in today's meta, biggest share
 * first, each with a plan, a Play button and the record so far with this deck.
 *
 * Everything is derived (`model.ts`): the opponents from the meta file, the plans from the deck's
 * archetype guide, the records from the games saved in this browser.
 */
import { More } from '../shell/More.tsx';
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
import { DeckTags } from '../decks/DeckTags.tsx';
import { Link, navigate } from '../router.tsx';
import { getStore } from '../store/index.ts';
import { settleStore } from '../store/open.ts';
import { useStoreReady } from '../store/ready.ts';
import type { GameMeta } from '../store/types.ts';
import {
  TIERS,
  archetypeCardIds,
  hardFirst,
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
import { finishedLessons, isFinished, lessonsFor, notInList } from '../lines/index.ts';
import { combosByTurn } from './combos.ts';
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
    // The opponents' first lists too, for their playstyle tags (follow-up slice F).
    const theirs = opponents(deck).flatMap((o) => deckById(`${o.archetypeId}#1`)?.spec.main ?? []);
    void loadCards([spec.leader, ...spec.main, ...archetypeCardIds(deck), ...new Set(theirs)])
      .then((m) => alive && setCards(m))
      .catch(() => undefined); // the list then shows card numbers only
    return () => {
      alive = false;
    };
  }, [deck]);

  const opps = useMemo(() => (deck ? hardFirst(deck, opponents(deck)) : []), [deck]);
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
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/">Home</Link> <span aria-hidden="true">›</span>{' '}
          <span aria-current="page">Train</span>
        </nav>
        <h1 id="page-title" tabIndex={-1}>
          Train a deck
        </h1>
        <p className="lede">Your decks against today’s meta. Pick one.</p>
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
  const mainIds = deck.main.map(([, id]) => id);
  const lessons = lessonsFor(deck.archetypeId);
  const finished = finishedLessons();
  const lessonsDone = lessons.filter((l) => isFinished(finished, deck.archetypeId, l.id)).length;
  const byTurn = combosByTurn(deck.leader, mainIds);
  const lessonLink = (id: string | undefined) =>
    id && lessons.some((l) => l.id === id) ? `/train/${slug}/lines/${id}` : null;
  return (
    <main
      className="page train"
      id="main"
      aria-labelledby="page-title"
      data-path={path}
      aria-busy={games === null || undefined}
    >
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span> <Link to="/train">Train</Link>{' '}
        <span aria-hidden="true">›</span> <span aria-current="page">{deck.name}</span>
      </nav>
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
            <b>Learn the deck</b>
            <span className="train-step-d">The game plan by turn and the mulligan rule.</span>
            <span className="train-step-a">
              <Link to={`/meta/${deck.leader}`}>Read the archetype guide</Link>
            </span>
          </li>
          <li>
            <b>Opening hands</b>
            <span className="train-step-d">Keep or redraw, with hands from this exact list.</span>
            <span className="train-step-a">
              <Link to={`/drills/mulligan?archetype=${arch}&deck=${encodeURIComponent(deck.id)}`}>
                Mulligan trainer
              </Link>
            </span>
          </li>
          <li>
            <b>The decisions that decide games</b>
            <span className="train-step-d">Three short drills.</span>
            <span className="train-step-a">
              {DRILLS.filter((d) => d.slug !== 'mulligan').map((d) => (
                <Link key={d.slug} to={`/drills/${d.slug}?archetype=${arch}`}>
                  {d.label}
                </Link>
              ))}
            </span>
          </li>
          {lessons.length > 0 && (
            <li data-testid="train-path-lines">
              <b>The deck’s own lines, on the board</b>
              <span className="train-step-d">
                {lessonsDone} of {lessons.length} done.
              </span>
              <span className="train-step-a">
                <Link to={`/train/${slug}/lines/${lessons[0]!.id}`}>
                  {lessonsDone === 0 ? 'Start the board lessons' : 'Board lessons'}
                </Link>
              </span>
            </li>
          )}
          <li data-testid="train-path-matchups">
            <b>The matchups</b>
            <span className="train-step-d">
              {opps.filter((o) => played(recs.get(o.archetypeId)) > 0).length} of {opps.length}{' '}
              played.{opps.some((o) => o.hard) ? ' Start with the hard ones:' : ''}
            </span>
            <span className="train-step-a" data-testid="train-hard">
              {opps
                .filter((o) => o.hard)
                .map((o) => (
                  <Link key={o.archetypeId} to={`/train/${slug}/${o.leaderId}`}>
                    {o.name}
                    <span className="sr-only"> matchup page</span>
                  </Link>
                ))}
              <a href="#train-gauntlet">All {opps.length} decks</a>
            </span>
          </li>
        </ol>
      </section>

      {lessons.length > 0 && (
        <section aria-labelledby="train-lines" data-testid="train-lines">
          <h2 id="train-lines">Board lessons: the lines of this deck</h2>
          <p className="subtle">Set positions with this deck’s cards. Walk each line in order.</p>
          <More label="About these lessons">
            <p>
              They run on the real rules. Each walks one line in order, says why, and stops you when
              the order is wrong. They are our reasoning from card text, not sourced play.
            </p>
          </More>
          <ol className="train-lines">
            {lessons.map((l) => {
              const missing = notInList(l, mainIds);
              const done = isFinished(finished, deck.archetypeId, l.id);
              return (
                <li key={l.id} data-lesson={l.id} data-done={done ? '' : undefined}>
                  <Link to={`/train/${slug}/lines/${l.id}`}>{l.title}</Link>{' '}
                  {done && <span className="chip success">Done</span>}
                  <span className="subtle train-line-when">{l.when}</span>
                  {missing.length > 0 && (
                    <span className="subtle train-line-when">
                      Uses {missing.map(nameOf).join(' and ')}, which this list does not run.
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {byTurn.some((t) => t.combos.length > 0) && (
        <section aria-labelledby="train-combos" data-testid="train-combos">
          <h2 id="train-combos">Combos to look for, by turn</h2>
          <p className="subtle">Turns are your own: turn 1 is your first.</p>
          <More label="Using these in a game">
            <p>
              In a game with Playmat mode off, open the coach’s <b>Combos</b> tab: it shows the line
              for the turn you are on, says which combos are ready and what the others are missing.
              Open a combo there to number its cards on the board.
            </p>
          </More>
          <div className="meta-scroll" role="region" aria-label="Combos by turn" tabIndex={0}>
            <table className="meta-table train-combos">
              <thead>
                <tr>
                  <th scope="col">Your turn</th>
                  <th scope="col">What the turn is for</th>
                  <th scope="col">Combos that start here</th>
                </tr>
              </thead>
              <tbody>
                {byTurn.map((t, i) => (
                  <tr key={t.turn}>
                    <th scope="row">
                      {t.turn}
                      {i === byTurn.length - 1 ? ' and later' : ''}
                    </th>
                    <td>{t.plan}</td>
                    <td>
                      {t.combos.length === 0 ? (
                        <span className="subtle">The earlier ones still apply.</span>
                      ) : (
                        <ul className="train-combo-list">
                          {t.combos.map((c) => {
                            const to = lessonLink(c.lesson);
                            return (
                              <li key={c.id}>
                                <b>{c.name}.</b> {c.why}
                                {c.defence && ' (On their turn.)'}{' '}
                                {to && <Link to={to}>Practice on the board</Link>}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="train-gauntlet">
        <h2 id="train-gauntlet">The decks to beat</h2>
        <p className="subtle">
          {opps.some((o) => o.hard) ? 'Hard matchups first, then' : 'Every deck in the meta,'} by
          share of top-8 finishes.
        </p>
        <More label="How this list is made">
          <p>
            {opps.some((o) => o.hard) && (
              <>
                <b>Hard matchups first</b>: the ones to learn before the rest, from your own
                research (no result in the app backs the choice yet; your record here will).{' '}
              </>
            )}
            Then every deck in the meta counted to {metaAsOf()}, biggest share of top-8 finishes
            first. The plans come from this deck’s archetype guide. Your record counts finished
            games with this deck against the AI, in this browser; rewound games are left out.
          </p>
        </More>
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
              <li
                key={o.archetypeId}
                className="train-opp"
                data-archetype={o.archetypeId}
                data-hard={o.hard ? '' : undefined}
              >
                <div className="train-opp-head">
                  <h3>
                    {o.name} <span className="subtle">{o.leaderId}</span>
                  </h3>
                  {cards.size > 0 && (
                    <DeckTags
                      main={deckById(`${o.archetypeId}#1`)?.spec.main ?? []}
                      lookup={(id) => cards.get(id)}
                      deckId={`${o.archetypeId}#1`}
                    />
                  )}
                  {o.hard && <span className="chip warning">Hard matchup</span>}
                  <span className="chip">
                    {o.extra ? 'No top-8 results counted' : `${o.share}% of the meta`}
                  </span>
                  {o.mirror && <span className="chip">Mirror</span>}
                  {o.pending && <span className="chip warning">No guide yet</span>}
                </div>
                <More label="The plan">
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
                      <b>With this list:</b> {note}{' '}
                      <span className="meta-infer">our reasoning</span>
                    </p>
                  )}
                  {missing.length > 0 && (
                    <p className="train-missing">
                      This list does not run{' '}
                      {missing.map((id) => `${nameOf(id)} (${id})`).join(', ')}, which the plan
                      names: it was written for the tournament lists.
                    </p>
                  )}
                </More>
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
