/**
 * `/sealed` (owner, 2026-12-04): an OP-18 sealed event against the AI. Open six packs, build a
 * 40-card deck from them on the six-color Monkey.D.Luffy, and play three best-of-one rounds
 * against opponents who each built from their own six packs; the deck can be changed between
 * rounds. The rules of a sealed deck are the engine's: this page asks `deckIssues` what is wrong.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { AiTier } from '@optcg/ai';
import { COLORS, type Card } from '@optcg/cards';
import { deckIssues, deckSizeFor } from '@optcg/engine';
import { ArtChoiceContext, CardFace, cardLabel } from '../art/index.ts';
import { Copies } from '../cards/Copies.tsx';
import { Inspector } from '../cards/Inspector.tsx';
import { PreviewButton } from '../decks/PreviewButton.tsx';
import { deckById, loadCards } from '../play/setup/decks.ts';
import { DeckTags } from '../decks/DeckTags.tsx';
import { Link } from '../router.tsx';
import { getStore } from '../store/index.ts';
import { settleStore } from '../store/open.ts';
import { useStoreReady } from '../store/ready.ts';
import type { GameSummary } from '../store/types.ts';
import {
  artsOf,
  byCost,
  countCards,
  newEvent,
  nextRound,
  poolArt,
  poolOf,
  recordOf,
  roundHref,
  roundResults,
  ROUNDS,
  sealedDeckId,
  SEALED_LEADER,
  sealedSpec,
  sideOf,
} from './model.ts';
import {
  deleteSealedEvent,
  saveSealedEvent,
  sealedEvents,
  subscribeSealed,
  type SealedEvent,
} from './store.ts';
import { PackOpening } from './PackOpening.tsx';
import './sealed.css';

const TIERS: { v: AiTier; label: string }[] = [
  { v: 'pirate', label: 'Pirate (plays its deck’s game plan)' },
  { v: 'warlord', label: 'Warlord (searches deeper)' },
  { v: 'emperor', label: 'Emperor (strongest)' },
  { v: 'rookie', label: 'Rookie (easiest)' },
];
const RESULT: Record<string, string> = { won: 'Won', lost: 'Lost', draw: 'Drawn' };
const RULES_SHEET = 'https://en.onepiece-cardgame.com/pdf/tournament_rules_manual_op02.pdf';
const EVENT_PAGE = 'https://en.onepiece-cardgame.com/events/store-tournament-op18.html';
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const newId = () =>
  `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`.replace(/:/g, '');
const newSeed = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0]!;
};

export default function SealedRoute({ path }: { path: string }) {
  const events = useSyncExternalStore(subscribeSealed, sealedEvents, sealedEvents);
  const e = events[0];
  const spec = sealedSpec();
  const [cards, setCards] = useState<ReadonlyMap<string, Card>>(new Map());
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [tier, setTier] = useState<AiTier>('pirate');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [said, setSaid] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  // The pack in hand (slice 17): which event, and which pack from 1. With none named, the next
  // sealed pack is (owner, 2026-12-15).
  const [flip, setFlip] = useState<{ id: string; n: number } | null>(null);
  const flipping = e && flip?.id === e.id ? flip.n : null;
  const opener = useRef<HTMLElement | null>(null);
  const storeReady = useStoreReady();

  useEffect(() => {
    document.title = 'Sealed event · OPTCG Sim';
    document.getElementById('page-title')?.focus();
  }, []);
  // Every card of the set (the pool and the opponents' decks are cards of it) and the Leader.
  useEffect(() => {
    let alive = true;
    void loadCards([SEALED_LEADER, ...Object.values(spec.cards).flat()])
      .then((m) => alive && setCards(m))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [spec]);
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

  const say = (t: string) => setSaid((p) => (p === t ? `${t} ` : t));
  const inspect = (id: string, from: HTMLElement) => {
    opener.current = from;
    setOpen(id);
  };

  const start = async () => {
    setBusy(true);
    try {
      const [{ buildSealedDeck }, all] = await Promise.all([
        import('@optcg/ai/sealed'),
        loadCards([SEALED_LEADER, ...Object.values(spec.cards).flat()]),
      ]);
      saveSealedEvent(
        newEvent({
          id: newId(),
          seed: newSeed(),
          tier,
          createdAt: new Date().toISOString(),
          build: (pool) => buildSealedDeck(pool, all).main,
        }),
      );
      setEditing(false);
      say('Your six packs are ready to open.');
    } finally {
      setBusy(false);
    }
  };

  const results = useMemo(() => (e ? roundResults(e, games ?? []) : []), [e, games]);
  const next = nextRound(results);
  const art = useMemo(() => (e && cards.size > 0 ? poolArt(e, cards) : null), [e, cards]);
  const finished = !!e && e.started && games !== null && next === null;
  const shown = open ? cards.get(open) : undefined;
  /** The deck is being built: from the last pack until the rounds, and between two of them. */
  const building =
    !!e && e.opened >= e.packs.length && flipping === null && (!e.started || editing);
  const pooled = e && open ? poolOf(e).filter((id) => id === open).length : 0;
  /** One copy more or less of the card whose details are open. */
  const setCopies = (d: 1 | -1) => {
    const at = e!.deck.lastIndexOf(open!);
    const deck = d > 0 ? [...e!.deck, open!] : e!.deck.filter((_, i) => i !== at);
    saveSealedEvent({ ...e!, deck });
    say(
      `${d > 0 ? 'Added' : 'Removed'} ${shown!.name}. Deck ${deck.length} of ${deckSizeFor('sealed')}.`,
    );
  };

  return (
    <ArtChoiceContext.Provider value={art}>
      <main
        className="page sealed"
        id="main"
        aria-labelledby="page-title"
        data-path={path}
        aria-busy={busy || undefined}
      >
        <h1 id="page-title" tabIndex={-1}>
          Sealed event
        </h1>
        {/* Once the packs are in hand the page is the packs or the builder: no intro above them. */}
        {(!e || finished) && (
          <p className="lede">
            {spec.name} [{spec.set}]: six packs, a 40-card deck, three rounds.
          </p>
        )}
        <p className="sr-only" role="status" aria-live="polite">
          {said}
        </p>

        {(!e || finished) && (
          <section aria-labelledby="sealed-how" className="sealed-how">
            {finished && e && (
              <p className="sealed-final" data-testid="sealed-final">
                <b>Event finished: {recordOf(results)}.</b> The rounds are below. Start another
                event for six new packs.
              </p>
            )}
            <div className="sealed-start">
              <label className="field">
                <span>Opponents</span>
                <select
                  className="input"
                  name="sealed-tier"
                  value={tier}
                  onChange={(ev) => setTier(ev.target.value as AiTier)}
                >
                  {TIERS.map((t) => (
                    <option key={t.v} value={t.v}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn primary"
                disabled={busy}
                onClick={() => void start()}
              >
                {busy ? 'Opening the box…' : finished ? 'Start a new event' : 'Get your six packs'}
              </button>
            </div>
            <details className="more">
              <summary>
                <h2 id="sealed-how">How a sealed event is played</h2>
              </summary>
              <div className="more-body">
                <ul>
                  <li>
                    You open <b>6 packs</b> of {spec.cardsPerPack} cards and build a{' '}
                    <b>40-card deck</b> from them, with a 10-card DON!! deck.
                  </li>
                  <li>
                    Your Leader is the six-color <b>Monkey.D.Luffy</b> (“Rainbow Luffy”): 5 Life,
                    5000 power. It counts as every card name, type and attribute, so “If your Leader
                    is…” and “has the {'{'}…{'}'} type” always hold.
                  </li>
                  <li>
                    Any colors go together, and there is <b>no 4-copy limit</b>: you may play every
                    copy you opened. Nothing is banned.
                  </li>
                  <li>
                    <b>3 rounds, best of one</b>, against three opponents with their own six packs.
                    The cards you leave out are your sideboard: you may change your deck between
                    rounds.
                  </li>
                  <li>Everything else is a normal game.</li>
                </ul>
                <p className="subtle small">
                  From Bandai’s{' '}
                  <a href={RULES_SHEET} target="_blank" rel="noreferrer">
                    sealed rules sheet
                  </a>{' '}
                  (linked from the{' '}
                  <a href={EVENT_PAGE} target="_blank" rel="noreferrer">
                    OP-18 release event
                  </a>
                  ). Stores choose the Leader rule; this event uses Rainbow Luffy, as most do.
                  Bandai does not publish what is in a pack: the odds here are estimates from
                  counted box openings (7 Commons, 3 Uncommons and 2 Rare-or-better cards a pack).
                  An alternate art turns up about once in fifteen packs, from the same counts;
                  Specials of other sets’ cards are not included.
                </p>
              </div>
            </details>
          </section>
        )}

        {e && (e.opened < e.packs.length || flipping !== null) && (
          <Packs
            e={e}
            cards={cards}
            set={spec.set}
            view={flipping}
            onView={(n) => setFlip(n === null ? null : { id: e.id, n })}
            onInspect={inspect}
            onSaid={say}
          />
        )}

        {e && building && (
          <Builder
            e={e}
            cards={cards}
            onInspect={inspect}
            onSaid={say}
            between={e.started}
            onDone={() => {
              if (!e.started) saveSealedEvent({ ...e, started: true });
              setEditing(false);
              say('Your deck is set.');
            }}
          />
        )}

        {e && e.started && !editing && (
          <section aria-labelledby="sealed-rounds">
            <h2 id="sealed-rounds">The rounds</h2>
            <p data-testid="sealed-record">
              <b>Record: {recordOf(results)}</b>
              {games === null ? ' · reading your games…' : ''}
            </p>
            <ol className="sealed-rounds">
              {results.map((r) => (
                <li key={r.round} data-round={r.round}>
                  <span className="sealed-round-name">
                    <b>Round {r.round}</b> against {r.opponent}
                    {cards.size > 0 && (
                      <DeckTags
                        main={deckById(sealedDeckId(e.id, r.round, 'opp'))?.spec.main ?? []}
                        lookup={(id) => cards.get(id)}
                      />
                    )}
                  </span>
                  <span className="sealed-round-result" data-testid="sealed-result">
                    {r.result ? RESULT[r.result] : r.round === next ? 'Next' : 'Not played yet'}
                  </span>
                  {r.result && r.gameId && (
                    <Link to={`/reviews/${encodeURIComponent(r.gameId)}`}>
                      Review
                      <span className="sr-only"> of round {r.round}</span>
                    </Link>
                  )}
                  {r.result && (
                    <PreviewButton
                      deck={deckById(sealedDeckId(e.id, r.round, 'opp'))}
                      label="Their deck"
                    />
                  )}
                  {r.round === next && (
                    <Link className="btn primary" to={roundHref(e, r.round)}>
                      Play round {r.round}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
            <p className="sealed-actions">
              {!finished && (
                <button type="button" className="btn" onClick={() => setEditing(true)}>
                  Change your deck
                </button>
              )}{' '}
              <PreviewButton
                deck={deckById(sealedDeckId(e.id, next ?? ROUNDS, 'me'))}
                label="Preview your deck"
                className="btn"
              />
            </p>
            {!finished && (
              <p className="subtle small">
                A round counts once its game is finished. A game you rewound does not count: play
                the round again.
              </p>
            )}
          </section>
        )}

        {e && !finished && (
          <p className="sealed-abandon">
            <button
              type="button"
              className="linkbtn"
              onClick={() => {
                if (!window.confirm('Leave this event? Its packs and deck are deleted.')) return;
                deleteSealedEvent(e.id);
                setEditing(false);
                say('The event was deleted.');
              }}
            >
              Leave this event
            </button>
          </p>
        )}

        {events.length > 1 && (
          <section aria-labelledby="sealed-past">
            <h2 id="sealed-past">Earlier events</h2>
            <ul className="sealed-past">
              {events.slice(1).map((p) => (
                <li key={p.id}>
                  {p.createdAt.slice(0, 10)} · {p.set} ·{' '}
                  {p.started ? recordOf(roundResults(p, games ?? [])) : 'not played'}
                </li>
              ))}
            </ul>
          </section>
        )}

        {shown && (
          <Inspector
            card={shown}
            versions={false}
            acts={building}
            slot={
              pooled > 0 && (
                <>
                  {building && (
                    <Copies
                      name={shown.name}
                      n={e!.deck.filter((id) => id === shown.id).length}
                      most={pooled}
                      onAdd={() => setCopies(1)}
                      onRemove={() => setCopies(-1)}
                    />
                  )}
                  <p>
                    <b>{pooled}</b> in your packs
                  </p>
                </>
              )
            }
            onClose={() => {
              setOpen(null);
              opener.current?.focus();
            }}
          />
        )}
      </main>
    </ArtChoiceContext.Provider>
  );
}

type InspectFn = (id: string, from: HTMLElement) => void;

/** A card as a tile: its face, with its count when there is more than one. */
function Tile({
  id,
  count,
  cards,
  art,
  onPress,
  pressLabel,
  onInspect,
}: {
  id: string;
  count: number;
  cards: ReadonlyMap<string, Card>;
  /** The printing this copy came as; left out, the best one opened. */
  art?: string | null | undefined;
  /** Present where pressing the card does something (adds it to the deck). */
  onPress?: (() => void) | undefined;
  pressLabel?: string;
  onInspect: InspectFn;
}) {
  const card = cards.get(id);
  const artwork =
    art === undefined || !card
      ? undefined
      : (card.artworks.find((a) => a.artworkId === art) ?? card.artworks[0]);
  const name = card ? cardLabel(card, count > 1 ? [plural(count, 'copy', 'copies')] : []) : id;
  return (
    <li className="sealed-tile" data-card={id}>
      <button
        type="button"
        className="sealed-face"
        disabled={!card}
        onClick={(ev) => (onPress ? onPress() : onInspect(id, ev.currentTarget))}
      >
        {card ? (
          <CardFace card={card} artwork={artwork} tile />
        ) : (
          <span className="sealed-unknown" />
        )}
        <span className="sr-only">
          {onPress ? `${pressLabel}: ` : ''}
          {name}
        </span>
        {count > 1 && (
          <span className="sealed-count" aria-hidden="true">
            ×{count}
          </span>
        )}
      </button>
      {onPress && (
        <button
          type="button"
          className="linkbtn sealed-read"
          disabled={!card}
          onClick={(ev) => onInspect(id, ev.currentTarget)}
        >
          Read<span className="sr-only"> {card?.name ?? id}</span>
        </button>
      )}
    </li>
  );
}

/** Opening the packs, one at a time: each is torn open and its cards turned over one by one. */
function Packs({
  e,
  cards,
  set,
  view,
  onView,
  onInspect,
  onSaid,
}: {
  e: SealedEvent;
  cards: ReadonlyMap<string, Card>;
  set: string;
  /** The pack in hand, from 1; null for the next sealed one. */
  view: number | null;
  onView: (n: number | null) => void;
  onInspect: InspectFn;
  onSaid: (t: string) => void;
}) {
  const total = e.packs.length;
  const n = view ?? e.opened + 1;
  const arts = useMemo(() => artsOf(e, cards), [e, cards]);
  const openTo = (k: number) => {
    saveSealedEvent({ ...e, opened: k });
    onSaid(`${k} of ${total} packs opened.`);
  };
  return (
    <section aria-labelledby="sealed-packs">
      <div className="sealed-packs-head">
        <h2 id="sealed-packs">Your packs</h2>
        <p data-testid="sealed-opened">
          {e.opened} of {total} opened.
        </p>
      </div>
      <PackOpening
        n={n}
        total={total}
        opened={e.opened}
        set={set}
        pack={e.packs[n - 1] ?? []}
        arts={arts[n - 1] ?? []}
        cards={cards}
        onInspect={onInspect}
        onOpen={() => {
          onView(n);
          openTo(Math.max(e.opened, n));
        }}
        onNextPack={() => onView(null)}
        onShowPack={() => onView(null)}
        onSkip={() => {
          onView(null);
          openTo(total);
        }}
      />
      {e.packs
        .slice(0, n - 1)
        .map((pack, i) => (
          <div key={i} className="sealed-pack">
            <h3>Pack {i + 1}</h3>
            <ul className="sealed-grid">
              {pack.map((id, k) => (
                <Tile
                  key={`${id}-${k}`}
                  id={id}
                  count={1}
                  cards={cards}
                  art={arts[i]?.[k] ?? null}
                  onInspect={onInspect}
                />
              ))}
            </ul>
          </div>
        ))
        .reverse()}
    </section>
  );
}

/** Building the deck from the pool: the engine says what is wrong with it. */
function Builder({
  e,
  cards,
  onInspect,
  onSaid,
  between,
  onDone,
}: {
  e: SealedEvent;
  cards: ReadonlyMap<string, Card>;
  onInspect: InspectFn;
  onSaid: (t: string) => void;
  /** True when the rounds have started: the deck is being changed between two of them. */
  between: boolean;
  onDone: () => void;
}) {
  const pool = useMemo(() => poolOf(e), [e]);
  const size = deckSizeFor('sealed');
  const [color, setColor] = useState<string>('');
  const [kind, setKind] = useState<string>('');
  const [why, setWhy] = useState('');
  const lookup = (id: string) => cards.get(id);
  const set = (deck: string[], words: string) => {
    saveSealedEvent({ ...e, deck });
    onSaid(`${words} Deck ${deck.length} of ${size}.`);
  };
  const side = useMemo(() => sideOf(pool, e.deck), [pool, e.deck]);
  const leaders = side.filter((id) => cards.get(id)?.category === 'Leader');
  const sideRows = byCost(
    countCards(side).filter(({ id }) => {
      const c = cards.get(id);
      if (!c || c.category === 'Leader') return false;
      if (color && !c.colors.includes(color as never)) return false;
      if (kind && c.category !== kind) return false;
      return true;
    }),
    cards,
  );
  const deckRows = byCost(countCards(e.deck), cards);
  const issues =
    cards.size === 0
      ? []
      : deckIssues(
          { leader: SEALED_LEADER, main: e.deck },
          lookup,
          'sealed',
          undefined,
          pool,
        ).filter((i) => i.severity === 'error');
  const add = (id: string) => set([...e.deck, id], `Added ${cards.get(id)?.name ?? id}.`);
  const remove = (id: string) => {
    const at = e.deck.lastIndexOf(id);
    if (at < 0) return;
    set(
      e.deck.filter((_, i) => i !== at),
      `Removed ${cards.get(id)?.name ?? id}.`,
    );
  };
  const suggest = async () => {
    const { buildSealedDeck, buildWords } = await import('@optcg/ai/sealed');
    const b = buildSealedDeck(pool, cards);
    setWhy(buildWords(b));
    set(b.main, 'A deck was suggested.');
  };
  const counters = e.deck.filter((id) => (cards.get(id)?.counter ?? 0) > 0).length;
  const curve = [1, 2, 3, 4, 5, 6, 7].map((c) => ({
    label: c === 1 ? '0-1' : c === 7 ? '7+' : String(c),
    n: e.deck.filter((id) => {
      const cost = cards.get(id)?.cost ?? 0;
      return c === 1 ? cost <= 1 : c === 7 ? cost >= 7 : cost === c;
    }).length,
  }));

  return (
    <section aria-labelledby="sealed-build" className="sealed-build">
      <h2 id="sealed-build">{between ? 'Change your deck' : 'Build your deck'}</h2>
      <p className="subtle">Press a card to add it; press − in your deck to take it out.</p>
      <div className="sealed-bar">
        <p className="sealed-size" data-testid="sealed-size">
          <b>
            {e.deck.length} / {size}
          </b>{' '}
          cards · {counters} Characters with a Counter
        </p>
        <button type="button" className="btn" onClick={() => void suggest()}>
          Suggest a deck
        </button>
        <button
          type="button"
          className="btn"
          disabled={e.deck.length === 0}
          onClick={() => {
            setWhy('');
            set([], 'The deck was cleared.');
          }}
        >
          Clear
        </button>
        <button
          type="button"
          className="btn primary"
          disabled={issues.length > 0 || cards.size === 0}
          onClick={onDone}
        >
          {between ? 'Use this deck' : 'Start the rounds'}
        </button>
      </div>
      {why && (
        <p className="subtle" data-testid="sealed-why">
          The suggestion picks the best body for each cost, then Counters, Blockers and removal.{' '}
          {why} Change anything you like.
        </p>
      )}
      {issues.length > 0 && (
        <ul className="sealed-issues" data-testid="sealed-issues">
          {issues.map((i, k) => (
            <li key={k}>{i.message}</li>
          ))}
        </ul>
      )}
      <ul className="sealed-curve" aria-label="Cards by cost">
        {curve.map((c) => (
          <li key={c.label}>
            <span className="subtle small">Cost {c.label}</span>
            <b>{c.n}</b>
          </li>
        ))}
      </ul>

      <div className="sealed-panes">
        <div className="sealed-pane">
          <h3>
            Your pool{' '}
            <span className="subtle">({plural(side.length - leaders.length, 'card')} left)</span>
          </h3>
          <div className="sealed-filters" role="group" aria-label="Show">
            <button
              type="button"
              className="sealed-opt"
              aria-pressed={color === ''}
              onClick={() => setColor('')}
            >
              All colors
            </button>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className="sealed-opt"
                aria-pressed={color === c}
                onClick={() => setColor(color === c ? '' : c)}
              >
                {c}
              </button>
            ))}
            {['Character', 'Event', 'Stage'].map((k) => (
              <button
                key={k}
                type="button"
                className="sealed-opt"
                aria-pressed={kind === k}
                onClick={() => setKind(kind === k ? '' : k)}
              >
                {k}s
              </button>
            ))}
          </div>
          <ul className="sealed-grid" data-testid="sealed-pool">
            {sideRows.map((r) => (
              <Tile
                key={r.id}
                id={r.id}
                count={r.count}
                cards={cards}
                onPress={() => add(r.id)}
                pressLabel="Add to your deck"
                onInspect={onInspect}
              />
            ))}
          </ul>
          {leaders.length > 0 && (
            <p className="subtle small" data-testid="sealed-leaders">
              You also opened {plural(leaders.length, 'Leader')} (
              {leaders.map((id) => cards.get(id)?.name ?? id).join(', ')}). A Leader card cannot go
              in a deck, and this event’s Leader is Rainbow Luffy.
            </p>
          )}
        </div>

        <div className="sealed-pane">
          <h3>Your deck</h3>
          {deckRows.length === 0 ? (
            <p className="subtle">
              Nothing yet. Add cards from your pool, or ask for a suggestion.
            </p>
          ) : (
            <ul className="sealed-deck" data-testid="sealed-deck">
              {deckRows.map((r) => {
                const c = cards.get(r.id);
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      className="iconbtn"
                      aria-label={`Remove one ${c?.name ?? r.id}`}
                      onClick={() => remove(r.id)}
                    >
                      −
                    </button>
                    <span className="sealed-n">{r.count} ×</span>
                    <button
                      type="button"
                      className="linkbtn sealed-name"
                      onClick={(ev) => onInspect(r.id, ev.currentTarget)}
                    >
                      {c?.name ?? r.id}
                    </button>
                    <span className="subtle small">
                      {c
                        ? [
                            `cost ${c.cost ?? 0}`,
                            c.power !== null ? `${c.power}` : c.category,
                            c.counter ? `Counter +${c.counter}` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')
                        : ''}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
