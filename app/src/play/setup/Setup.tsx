/**
 * Game setup (flows F3a): your deck, the opponent (Warlord, Emperor, Pirate or Rookie AI, or a second player at this device),
 * who chooses first, and game options. Every choice has a default, so Start is one click away.
 * URL parameters prefill it for tests and shared links: `?p1=OP17-039&p2=OP17-058&opp=hotseat
 * &first=me&seed=42&speed=4&skip=1&scenario=defend&start=1`.
 */
import { usePlaymatMode } from '../../art/playmatMode.ts';
import { More } from '../../shell/More.tsx';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SetupFlow, type SetupRow, type SetupStep } from './SetupFlow.tsx';
import type { Card } from '@optcg/cards';
import type { Speed } from '../game/controller.ts';
import { Link } from '../../router.tsx';
import {
  ARCHETYPES,
  automationLine,
  deckById,
  deckFormat,
  SEALED,
  sealedPoolOf,
  DECKS,
  deckByLeader,
  loadCards,
  loadCardsReport,
  SAVED,
  savedOptions,
  TRAINING,
  TRAINING_DECKS,
  TUTORIAL,
  TUTORIAL_DECKS,
} from './decks.ts';
import { TUTORIAL_DECK_IDS } from '../../tutorial/decks.ts';
import { checkSetupDeck, unavailableText } from './check.ts';
import { getMainDeck } from '../../decks/mainDeck.ts';
import { STARTER, starterLabel, useStarters, type StarterOption } from '../../decks/starter.ts';
import { deckTitle } from '../../decks/names.ts';
import { PreviewButton } from '../../decks/PreviewButton.tsx';

const FindDeck = lazy(() => import('./FindDeck.tsx'));
// The playstyle tags and their rules load beside the deck's cards, not with the Play page.
const DeckTags = lazy(() =>
  import('../../decks/DeckTags.tsx').then((m) => ({ default: m.DeckTags })),
);
const StarterNote = lazy(() => import('../../decks/StarterNote.tsx'));

/**
 * Turn-time copy (review M5a-21). It must match docs/benchmarks.md "Pacing"; `app/test/setup-copy.test.ts`
 * fails when the two drift apart.
 */
export const TURN_TIME_PIRATE = 'typically 1–8 s a turn at 1×, up to about 10 s for a long one';
export const TURN_TIME_WARLORD = 'typically 4–8 s a turn at 1×, up to about 11 s for a long one';
export const TURN_TIME_EMPEROR = 'typically 10–15 s a turn at 1×, up to about 17 s for a long one';
export const TURN_TIME_ROOKIE = 'typically 1–8 s a turn at 1×, up to about 12 s for a long one';

/** The opponent: an AI tier, or a second player at this device. */
export type Opponent = 'warlord' | 'emperor' | 'pirate' | 'rookie' | 'hotseat';

export interface SetupChoice {
  myDeck: string;
  theirDeck: string;
  opponent: Opponent;
  first: 'roll' | 'me' | 'opp';
  names: [string, string];
  autoSkip: boolean;
  alwaysSkip: boolean;
  speed: Speed;
  seed: number | undefined;
  scenario?: string;
  /**
   * The first full game after the tutorial (M7 WP6, flows F2 step 6): the tutorial decks, Rookie,
   * Learner verbosity and the tier-1 lethal detector always on, for this one game only.
   */
  firstGame?: boolean;
  paused?: boolean;
  /** Tests: `iterations` makes the AI's search the same on every machine (`?aibudget=`). */
  aiBudgets?: 'iterations' | 'ms';
}

function fromUrl(): Partial<SetupChoice> & { start?: boolean } {
  const q = new URLSearchParams(window.location.search);
  const out: Partial<SetupChoice> & { start?: boolean } = {};
  const p1 = q.get('p1');
  const p2 = q.get('p2');
  if (p1) out.myDeck = (deckById(p1) ?? deckByLeader(p1))?.id;
  if (p2) out.theirDeck = (deckById(p2) ?? deckByLeader(p2))?.id;
  const opp = q.get('opp');
  if (
    opp === 'hotseat' ||
    opp === 'rookie' ||
    opp === 'pirate' ||
    opp === 'warlord' ||
    opp === 'emperor'
  )
    out.opponent = opp;
  const first = q.get('first');
  if (first === 'me' || first === 'opp' || first === 'roll') out.first = first;
  const seed = q.get('seed');
  if (seed && /^\d+$/.test(seed)) out.seed = Number(seed);
  const speed = q.get('speed');
  if (speed === 'step') out.speed = 'step';
  else if (speed && ['0.5', '1', '2', '4'].includes(speed)) out.speed = Number(speed) as Speed;
  if (q.get('skip') === '1') out.alwaysSkip = true;
  if (q.get('ask') === '1') out.autoSkip = false;
  if (q.get('paused') === '1') out.paused = true;
  const budget = q.get('aibudget');
  if (budget === 'iterations' || budget === 'ms') out.aiBudgets = budget;
  const sc = q.get('scenario');
  // A named scenario, or `json:<base64url>` with a described position (tests, shared positions).
  if (sc) out.scenario = sc;
  const n1 = q.get('n1');
  const n2 = q.get('n2');
  if (n1 && n2) out.names = [n1.slice(0, 20), n2.slice(0, 20)];
  if (q.get('start') === '1') out.start = true;
  // The first-game preset (flows F2 step 6): the tutorial decks against Rookie, named on screen.
  if (q.get('preset') === 'first') {
    out.myDeck = TUTORIAL_DECK_IDS.mine;
    out.theirDeck = TUTORIAL_DECK_IDS.theirs;
    out.opponent = 'rookie';
    out.firstGame = true;
  }
  return out;
}

const COLOR_WORD: Record<string, string> = {};

/** The address that sets this game up again (and starts it, with `&start=1`). */
export function queryOfChoice(c: SetupChoice): string {
  const q = new URLSearchParams({ p1: c.myDeck, p2: c.theirDeck, opp: c.opponent });
  if (c.first !== 'roll') q.set('first', c.first);
  if (c.seed !== undefined) q.set('seed', String(c.seed));
  if (c.alwaysSkip) q.set('skip', '1');
  if (!c.autoSkip) q.set('ask', '1');
  if (c.opponent === 'hotseat') {
    q.set('n1', c.names[0]);
    q.set('n2', c.names[1]);
  }
  return `?${q.toString()}`;
}

/** One line per opponent on the page; the whole of it is under "About the opponents". */
const OPPONENTS: { v: Opponent; name: string; short: string; about: string }[] = [
  {
    v: 'warlord',
    name: 'Warlord AI',
    short: 'plans each turn',
    about: `plans each turn by trying thousands of lines against hands it guesses from your deck’s usual lists (it never sees your hidden cards), and explains each move · ${TURN_TIME_WARLORD}`,
  },
  {
    v: 'emperor',
    name: 'Emperor AI',
    short: 'the Warlord with more time to think',
    about: `the Warlord’s search with more than twice the thinking time; not measured to play stronger · ${TURN_TIME_EMPEROR}`,
  },
  {
    v: 'pirate',
    name: 'Pirate AI',
    short: 'plays its deck’s game plan',
    about: `plays its deck’s game plan one turn at a time, and explains each move · ${TURN_TIME_PIRATE}`,
  },
  {
    v: 'rookie',
    name: 'Rookie AI',
    short: 'random legal moves',
    about: `plays random legal moves, but always defends a lethal attack and never attacks when it cannot win · ${TURN_TIME_ROOKIE}`,
  },
  {
    v: 'hotseat',
    name: 'Second player at this device',
    short: 'take turns',
    about: 'hotseat, with a handoff screen between turns',
  },
];

/** The Play page: the heading, then the shared setup. */
export function Setup(props: {
  onStart: (c: SetupChoice) => void;
  loading: boolean;
  error: string | null;
}) {
  const firstGame = new URLSearchParams(window.location.search).get('preset') === 'first';
  const mat = usePlaymatMode();
  return (
    <main className="page setup" id="main">
      <h1>New game</h1>
      {firstGame && (
        <p className="notice" role="note" data-testid="first-game-note">
          <b>Your first full game.</b> Set for your first game: the tutorial decks, the Rookie AI,
          the coach explaining in full (Learner) and the lethal detector always on. Change in
          Settings later.
          {mat &&
            ' The coach is in the side panel: turn off Playmat mode in the game’s menu to see it.'}
        </p>
      )}
      <p className="lede">Start with these, or change any line.</p>
      <PlaySetup {...props} />
    </main>
  );
}

/**
 * The setup itself, on the Play page and in Home's dialog (`preset` is what Home asks for;
 * without it the address is read).
 */
export function PlaySetup({
  onStart,
  loading,
  error,
  preset,
}: {
  onStart: (c: SetupChoice) => void;
  loading: boolean;
  error: string | null;
  preset?: Partial<SetupChoice>;
}) {
  const [url] = useState<Partial<SetupChoice> & { start?: boolean }>(() => preset ?? fromUrl());
  // No deck in the address: the player's main deck (decks/mainDeck.ts), else the first meta list.
  const [myDeck, setMyDeck] = useState(
    () => url.myDeck ?? deckById(getMainDeck())?.id ?? DECKS[0]!.id,
  );
  const [theirDeck, setTheirDeck] = useState(
    url.theirDeck ?? DECKS.find((d) => d.leader === 'OP17-058')?.id ?? DECKS[3]!.id,
  );
  const [opponent, setOpponent] = useState<Opponent>(url.opponent ?? 'warlord');
  const [first, setFirst] = useState<'roll' | 'me' | 'opp'>(url.first ?? 'roll');
  const [names, setNames] = useState<[string, string]>(url.names ?? ['Player 1', 'Player 2']);
  const [autoSkip, setAutoSkip] = useState(url.autoSkip ?? true);
  const [alwaysSkip, setAlwaysSkip] = useState(url.alwaysSkip ?? false);
  const [seed, setSeed] = useState(url.seed !== undefined ? String(url.seed) : '');
  const speed = url.speed ?? 1;
  // The first-game coach defaults stay for this game whatever the player changes here.
  const firstGame = url.firstGame === true;

  // Card data for the two chosen decks, so the automation copy can tell cards with no effect from
  // cards whose effect is not scripted. The line appears once the sets have loaded.
  const [deckCards, setDeckCards] = useState<ReadonlyMap<string, Card>>(new Map());
  /** The pair of decks whose cards are loaded (Start waits for it; review M6-4). */
  const [readyFor, setReadyFor] = useState('');
  /** Cards whose set could not be fetched: "Card unavailable" with a retry, never "Unknown card" (review N-4). */
  const [unavailable, setUnavailable] = useState<ReadonlySet<string>>(new Set());
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const ids = [myDeck, theirDeck].flatMap((id) => {
      const d = deckById(id);
      return d ? [d.spec.leader, ...d.spec.main] : [];
    });
    loadCardsReport(ids).then(
      (r) => {
        if (!live) return;
        setDeckCards(r.cards);
        setUnavailable(r.unavailable);
        setReadyFor(`${myDeck}|${theirDeck}`);
      },
      () => {
        if (!live) return;
        setUnavailable(new Set(ids));
        setReadyFor(`${myDeck}|${theirDeck}`);
      },
    );
    return () => {
      live = false;
    };
  }, [myDeck, theirDeck, attempt]);

  // One validation source with the builder and game start (flows F3a step 2, F17 step 7). Once the
  // cards are loaded, a card the data does not know is "Unknown card" here too (review M6-4).
  const cardsReady = readyFor === `${myDeck}|${theirDeck}`;
  const checks = (['mine', 'theirs'] as const).map((seat) => {
    const id = seat === 'mine' ? myDeck : theirDeck;
    const d = deckById(id);
    if (!d)
      return {
        seat,
        unavailable: [],
        problems: ['This deck was not found (deleted in another tab?).'],
      };
    if (!cardsReady) return { seat, unavailable: [], problems: [] };
    return {
      seat,
      ...checkSetupDeck(d.spec, deckCards, unavailable, deckFormat(id), sealedPoolOf(id)),
    };
  });
  const problems = checks.flatMap((c) => c.problems.map((text) => ({ seat: c.seat, text })));
  const cantLoad = checks.some((c) => c.unavailable.length > 0);

  const choice = (): SetupChoice => ({
    myDeck,
    theirDeck,
    opponent,
    first,
    names,
    autoSkip,
    alwaysSkip,
    speed,
    seed: /^\d+$/.test(seed) ? Number(seed) : undefined,
    ...(url.scenario ? { scenario: url.scenario } : {}),
    ...(firstGame ? { firstGame: true } : {}),
    ...(url.paused ? { paused: true } : {}),
    ...(url.aiBudgets ? { aiBudgets: url.aiBudgets } : {}),
  });

  useEffect(() => {
    if (url.start) onStart(choice());
    // Autostart once, from the URL only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hot = opponent === 'hotseat';
  const mine = deckById(myDeck);
  const theirs = deckById(theirDeck);
  const retry = () => setAttempt((n) => n + 1);
  const issues = (seat: 'mine' | 'theirs') => (
    <DeckIssues
      name={seat}
      problems={problems.filter((p) => p.seat === seat).map((p) => p.text)}
      unavailable={checks[seat === 'mine' ? 0 : 1]!.unavailable}
      onRetry={retry}
    />
  );
  const firstWords = {
    roll: 'Roll for who chooses first',
    me: hot ? `${names[0]} chooses first or second` : 'You choose first or second',
    opp: hot ? `${names[1]} chooses first or second` : 'The AI chooses first or second',
  }[first];
  const who = OPPONENTS.find((o) => o.v === opponent)!;

  const rows: SetupRow[] = [
    {
      step: 'mine',
      label: hot ? `${names[0]}’s deck` : 'Your deck',
      data: myDeck,
      value: (
        <>
          {mine ? deckTitle(mine) : 'Not found'}
          {issues('mine')}
        </>
      ),
    },
    {
      step: 'opponent',
      label: 'Opponent',
      data: opponent,
      value: hot ? `${who.name}: ${names[0]} and ${names[1]}` : who.name,
    },
    {
      step: 'theirs',
      label: hot ? `${names[1]}’s deck` : 'Opponent’s deck',
      data: theirDeck,
      value: (
        <>
          {theirs ? deckTitle(theirs) : 'Not found'}
          {issues('theirs')}
        </>
      ),
    },
    {
      step: 'game',
      label: 'Game options',
      data: first,
      value: [
        firstWords,
        autoSkip ? 'skips empty windows' : 'asks at every window',
        ...(alwaysSkip && !hot ? ['skips to your decisions'] : []),
        ...(seed ? [`seed ${seed}`] : []),
      ].join(' · '),
    },
  ];

  const steps: SetupStep[] = [
    {
      id: 'mine',
      title: hot ? `${names[0]}’s deck` : 'Your deck',
      body: (
        <DeckPicker
          legend={hot ? `${names[0]}’s deck` : 'Your deck'}
          name="mine"
          value={myDeck}
          onChange={setMyDeck}
          problems={problems.filter((p) => p.seat === 'mine').map((p) => p.text)}
          unavailable={checks[0]!.unavailable}
          onRetry={retry}
          compact
        />
      ),
    },
    {
      id: 'opponent',
      title: 'Opponent',
      body: (
        <>
          <div className="radio-list" role="radiogroup" aria-label="Opponent">
            {OPPONENTS.map((o) => (
              <label key={o.v} className="check">
                <input
                  type="radio"
                  name="opp"
                  checked={opponent === o.v}
                  onChange={() => setOpponent(o.v)}
                />
                <span>
                  <b>{o.name}</b> <span className="subtle">· {o.short}</span>
                </span>
              </label>
            ))}
          </div>
          {hot && (
            <div className="names">
              <label className="field">
                <span>Player 1 name</span>
                <input
                  className="input"
                  value={names[0]}
                  maxLength={20}
                  onChange={(e) => setNames([e.target.value, names[1]])}
                />
              </label>
              <label className="field">
                <span>Player 2 name</span>
                <input
                  className="input"
                  value={names[1]}
                  maxLength={20}
                  onChange={(e) => setNames([names[0], e.target.value])}
                />
              </label>
            </div>
          )}
          <More label="About the opponents">
            <ul>
              {OPPONENTS.map((o) => (
                <li key={o.v}>
                  <b>{o.name}</b>: {o.about}
                </li>
              ))}
            </ul>
          </More>
        </>
      ),
    },
    {
      id: 'theirs',
      title: hot ? `${names[1]}’s deck` : 'Opponent’s deck',
      body: (
        <DeckPicker
          legend={hot ? `${names[1]}’s deck` : 'Opponent’s deck'}
          name="theirs"
          value={theirDeck}
          onChange={setTheirDeck}
          problems={problems.filter((p) => p.seat === 'theirs').map((p) => p.text)}
          unavailable={checks[1]!.unavailable}
          onRetry={retry}
          compact
        />
      ),
    },
    {
      id: 'game',
      title: 'Game options',
      body: (
        <>
          <div className="radio-list" role="radiogroup" aria-label="Who chooses first or second">
            <p className="field-label">Who chooses first or second</p>
            {(
              [
                ['roll', 'Roll for it', 'the higher roll chooses'],
                ['me', hot ? `${names[0]} chooses` : 'I choose', ''],
                ['opp', hot ? `${names[1]} chooses` : 'The AI chooses', ''],
              ] as const
            ).map(([v, label, sub]) => (
              <label key={v} className="check">
                <input
                  type="radio"
                  name="first"
                  checked={first === v}
                  onChange={() => setFirst(v)}
                />
                <span>
                  {label} {sub && <span className="subtle">· {sub}</span>}
                </span>
              </label>
            ))}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={autoSkip}
              onChange={(e) => setAutoSkip(e.target.checked)}
            />
            <span>
              Skip empty windows <span className="subtle">· off means “always ask me”</span>
            </span>
          </label>
          {!hot && (
            <label className="check">
              <input
                type="checkbox"
                checked={alwaysSkip}
                onChange={(e) => setAlwaysSkip(e.target.checked)}
              />
              <span>
                Always skip to my decisions{' '}
                <span className="subtle">· still stops at every choice you owe</span>
              </span>
            </label>
          )}
          <label className="field">
            <span>Seed (optional, for a repeatable game)</span>
            <input
              className="input"
              inputMode="numeric"
              value={seed}
              onChange={(e) => setSeed(e.target.value.replace(/\D/g, ''))}
            />
          </label>
        </>
      ),
    },
  ];

  const notices = (
    <>
      {problems.length > 0 && (
        <p className="notice warning-notice" role="alert" data-testid="deck-problems">
          Start is off until{' '}
          {problems.some((p) => p.seat === 'mine') && problems.some((p) => p.seat === 'theirs')
            ? 'both decks are fixed'
            : 'the deck is fixed'}
          : {problems.length} problem{problems.length === 1 ? '' : 's'}, listed under the deck.
        </p>
      )}
      {cantLoad && problems.length === 0 && (
        <p className="notice warning-notice" role="alert" data-testid="cards-unavailable">
          Start is off until the card data loads: use Retry under the deck.
        </p>
      )}
      {error && (
        <p className="notice warning-notice" role="alert">
          Couldn’t start the game: {error}
        </p>
      )}
    </>
  );

  const automationLines = [myDeck, theirDeck].map((id, i) => {
    const d = deckById(id);
    const seat = hot ? `${names[i]}’s deck` : i === 0 ? 'Your deck' : 'The AI’s deck';
    // Beside an invalid deck the line would read as approval: the deck's own problems stand alone (review N-4).
    const clean = checks[i]!.problems.length === 0 && checks[i]!.unavailable.length === 0;
    return clean && d && [d.spec.leader, ...d.spec.main].every((c) => deckCards.has(c)) ? (
      <li key={i}>{automationLine(d, seat, deckCards)}</li>
    ) : null;
  });

  return (
    <SetupFlow
      title="This game"
      rows={rows}
      steps={steps}
      startLabel="Start game"
      busy={loading || !cardsReady}
      canStart={!(loading || !cardsReady || problems.length > 0 || cantLoad)}
      onStart={() => onStart(choice())}
      notices={notices}
      below={
        <>
          <More label="What plays automatically">
            <ul className="automation" data-testid="automation">
              {automationLines}
            </ul>
          </More>
          {!preset && (
            <p className="subtle">
              Or <Link to="/sealed">play a sealed event</Link>, or{' '}
              <Link to="/watch">watch the AI play two decks</Link>.
            </p>
          )}
        </>
      }
    />
  );
}

/** A deck's check failures and cards that did not load, under its line or its picker. */
function DeckIssues({
  name,
  problems,
  unavailable,
  onRetry,
}: {
  name: string;
  problems: string[];
  unavailable: string[];
  onRetry?: (() => void) | undefined;
}) {
  return (
    <>
      {unavailable.length > 0 && (
        <div className="deck-problems" data-testid={`deck-unavailable-${name}`}>
          <p>The card data for this deck did not load.</p>
          <ul>
            {unavailableText(unavailable).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <button type="button" className="btn small" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
      {problems.length > 0 && (
        <div className="deck-problems" data-testid={`deck-problems-${name}`}>
          <p>
            {problems.length} problem{problems.length === 1 ? '' : 's'}: fix{' '}
            {problems.length === 1 ? 'it' : 'them'} in the deck builder.
          </p>
          <ul>
            {problems.slice(0, 5).map((p, i) => (
              <li key={i}>{p}</li>
            ))}
            {problems.length > 5 && <li>and {problems.length - 5} more</li>}
          </ul>
        </div>
      )}
    </>
  );
}

export function DeckPicker({
  legend,
  name,
  value,
  onChange,
  problems,
  unavailable = [],
  onRetry,
  compact = false,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (id: string) => void;
  /** This deck's check failures, shown under the picker (review M6-8). */
  problems: string[];
  /** Cards whose data could not be loaded (a network failure), with a retry. */
  unavailable?: string[];
  onRetry?: () => void;
  compact?: boolean;
}) {
  const saved = savedOptions();
  const starters = useStarters();
  const current = deckById(value) ?? DECKS[0]!;
  // "Find a deck" (follow-up slice E): the Decks page's filterable list, in a dialog.
  const [finding, setFinding] = useState(false);
  const findBtn = useRef<HTMLButtonElement>(null);
  // The chosen deck's playstyle tags (follow-up slice F): its cards, from the cached sets.
  const [deckCards, setDeckCards] = useState<{ id: string; cards: ReadonlyMap<string, Card> }>();
  // Keyed on the list, not the object: a saved deck's option is made anew on every render.
  const listKey = `${current.id}|${current.spec.leader}|${current.spec.main.join(',')}`;
  useEffect(() => {
    let alive = true;
    const [id, leader, main] = listKey.split('|') as [string, string, string];
    void loadCards([leader, ...main.split(',').filter(Boolean)])
      .then((m) => alive && setDeckCards({ id, cards: m }))
      .catch(() => undefined); // no tags, then
    return () => {
      alive = false;
    };
  }, [listKey]);
  const closeFind = () => {
    setFinding(false);
    // After the dialog has gone: the dialog's own close would put focus back on <body>.
    requestAnimationFrame(() => findBtn.current?.focus());
  };
  const inGroup =
    current.archetype === SAVED
      ? saved
      : current.archetype === TUTORIAL
        ? TUTORIAL_DECKS
        : current.archetype === TRAINING
          ? TRAINING_DECKS
          : current.archetype === STARTER
            ? starters
            : current.archetype === SEALED
              ? [current]
              : DECKS.filter((d) => d.archetype === current.archetype);
  return (
    <fieldset className={`setup-col deck-picker ${compact ? 'compact' : ''}`}>
      <legend>{legend}</legend>
      <label className="field">
        <span>Archetype</span>
        <select
          className="input"
          value={current.archetype}
          onChange={(e) =>
            onChange(
              e.target.value === SAVED
                ? saved[0]!.id
                : e.target.value === TUTORIAL
                  ? TUTORIAL_DECKS[name === 'theirs' ? 1 : 0]!.id
                  : e.target.value === TRAINING
                    ? TRAINING_DECKS[0]!.id
                    : e.target.value === STARTER
                      ? starters[0]!.id
                      : DECKS.find((d) => d.archetype === e.target.value)!.id,
            )
          }
          name={`${name}-archetype`}
        >
          {/* A sealed event's deck is chosen on the event's page, and shown here when it is. */}
          {current.archetype === SEALED && <option value={SEALED}>Sealed event</option>}
          {saved.length > 0 && <option value={SAVED}>Your decks ({saved.length})</option>}
          <option value={TRAINING}>Training decks ({TRAINING_DECKS.length})</option>
          <option value={TUTORIAL}>Tutorial decks ({TUTORIAL_DECKS.length})</option>
          {starters.length > 0 && (
            <option value={STARTER}>Starter decks ({starters.length})</option>
          )}
          <optgroup label="Tournament decks">
            {ARCHETYPES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.leaderId}) · {a.colors.map((c) => COLOR_WORD[c] ?? c).join('/')}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="field">
        <span>List</span>
        <select
          className="input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          name={`${name}-list`}
        >
          {inGroup.map((d, i) => (
            <option key={d.id} value={d.id}>
              {d.archetype === STARTER
                ? starterLabel(d as StarterOption)
                : d.archetype === SEALED
                  ? deckTitle(d)
                  : d.archetype === SAVED || d.archetype === TUTORIAL || d.archetype === TRAINING
                    ? `${d.name} · ${d.leader}`
                    : `${d.build ?? `List ${i + 1}`}: ${d.source}`}
            </option>
          ))}
        </select>
      </label>
      <p className="subtle small">
        {current.spec.main.length} cards · {deckTitle(current)} ·{' '}
        {current.archetype === SAVED ? (
          <Link to={`/decks/${current.id.replace(/^saved:/, '')}`}>edit in the deck builder</Link>
        ) : current.archetype === TRAINING ? (
          <Link to={`/train/${current.id.replace(/^training:/, '')}`}>
            train this deck against the meta
          </Link>
        ) : current.archetype === SEALED ? (
          <Link to="/sealed">back to the sealed event</Link>
        ) : current.archetype === TUTORIAL ? (
          <span>made for the tutorial: the decks as sold are under Starter decks</span>
        ) : (
          <a href={current.url} target="_blank" rel="noreferrer">
            {current.archetype === STARTER ? 'source card list' : 'source decklist'}
          </a>
        )}
      </p>
      {deckCards?.id === current.id && (
        <Suspense fallback={null}>
          {current.archetype === STARTER && (
            <StarterNote deck={current as StarterOption} cards={deckCards.cards} />
          )}
          <DeckTags
            main={current.spec.main}
            lookup={(id) => deckCards.cards.get(id)}
            deckId={current.id}
          />
        </Suspense>
      )}
      <p className="deck-preview-row deck-find-row">
        <button
          ref={findBtn}
          type="button"
          className="btn small"
          aria-haspopup="dialog"
          aria-label={`Find a deck (${legend})`}
          data-testid="find-deck-open"
          onClick={() => setFinding(true)}
        >
          Find a deck
        </button>
        <PreviewButton deck={current} label="Preview this deck" where={legend} />
      </p>
      {finding &&
        createPortal(
          <Suspense fallback={null}>
            <FindDeck
              title={`Find a deck: ${legend}`}
              name={name}
              current={value}
              onChoose={(id) => {
                onChange(id);
                closeFind();
              }}
              onClose={closeFind}
            />
          </Suspense>,
          document.body,
        )}
      <DeckIssues name={name} problems={problems} unavailable={unavailable} onRetry={onRetry} />
    </fieldset>
  );
}
