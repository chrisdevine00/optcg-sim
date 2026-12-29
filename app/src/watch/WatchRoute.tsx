/**
 * `/watch`: the AI plays both seats, and the page shows why it made each move (watch/model.ts).
 * Setup picks the two decks and each side's strength; the board shows side A (or B, from the
 * panel) with the other side's hand in the panel. Nothing is saved: a watched game is not one of
 * the player's games, and stays out of every record.
 */
import { introWanted, leaderFacts, type VersusSide } from '../play/intro/wanted.ts';
const VersusIntro = lazy(() => import('../play/intro/VersusIntro.tsx'));
import { More } from '../shell/More.tsx';
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from 'react';
import type { AiTier } from '@optcg/ai';
import { priorCardIds } from '@optcg/ai';
import type { PlayerId } from '@optcg/engine';
import { Footer } from '../Footer.tsx';
import { Header } from '../Header.tsx';
import { navigate } from '../router.tsx';
import { getHome } from '../decks/homeDeck.ts';
import { deckTitle } from '../decks/names.ts';
import { GameController, type GameConfig } from '../play/game/controller.ts';
import { Game } from '../play/game/Game.tsx';
import { loadMatAhead } from '../play/mat/loadMat.ts';
import { SetupFlow } from '../play/setup/SetupFlow.tsx';
import { DeckPicker } from '../play/setup/DeckPicker.tsx';
import { TURN_TIME_PIRATE, TURN_TIME_ROOKIE, TURN_TIME_WARLORD } from '../play/setup/choice.ts';
import { DECKS, deckById, loadCards } from '../play/setup/decks.ts';
import {
  choiceFromQuery,
  notesText,
  queryOf,
  sideNames,
  tierWord,
  watchFile,
  WATCH_TIERS,
  type Flag,
  type WatchChoice,
  type WatchHeader,
} from './model.ts';
import { playback, type Pace } from './playback.ts';
import { actionWords, decisionRows, WatchPanel } from './WatchPanel.tsx';
import '../play/play.css';
import '../play/review/review.css';
import './watch.css';

loadMatAhead();

const TIER_ABOUT: Record<string, string> = {
  rookie: `random legal moves, but defends lethal and never attacks when it cannot win · ${TURN_TIME_ROOKIE}`,
  pirate: `plays its deck’s plan one turn at a time · ${TURN_TIME_PIRATE}`,
  warlord: `searches deeper, the strongest the app offers by default · ${TURN_TIME_WARLORD}`,
};

function seedNow(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0]! % 2147483647;
}

/** The opponent the Train page leads with for Franky (Spandam), else the second meta list. */
const defaultB = () =>
  DECKS.find((d) => d.leader === 'OP18-079')?.id ??
  DECKS.find((d) => d.leader === 'OP17-039')?.id ??
  DECKS[1]!.id;

async function startWatch(c: WatchChoice, seed: number): Promise<GameController> {
  const A = deckById(c.a);
  const B = deckById(c.b);
  if (!A || !B) throw new Error('One of the decks was not found.');
  const cards = await loadCards([
    A.spec.leader,
    ...A.spec.main,
    B.spec.leader,
    ...B.spec.main,
    // Each side's public guess at the other's list (ARCHITECTURE §4.3).
    ...priorCardIds(A.spec.leader),
    ...priorCardIds(B.spec.leader),
  ]);
  const names = sideNames(
    cards.get(A.spec.leader)?.name ?? 'Side A',
    cards.get(B.spec.leader)?.name ?? 'Side B',
  );
  const config: GameConfig = {
    mode: 'watch',
    human: 'p1',
    names,
    tier: c.tierA,
    autoSkip: true,
    alwaysSkip: false,
    // Follow-up slice B (owner, 2026-12-14): Watch opens stopped. Next move plays one move and
    // waits; Play runs at half speed (slice 14), so a move and its reason can be read.
    speed: 'step',
    aiBudgets: c.repeatable ? 'iterations' : 'ms',
    watch: {
      decks: { p1: A.spec.main, p2: B.spec.main },
      cardIds: { p1: [A.spec.leader, ...A.spec.main], p2: [B.spec.leader, ...B.spec.main] },
      tiers: { p1: c.tierA, p2: c.tierB },
    },
  };
  const chooser: PlayerId | undefined = c.first === 'a' ? 'p1' : c.first === 'b' ? 'p2' : undefined;
  return new GameController(
    cards,
    { setup: { seed, decks: { p1: A.spec, p2: B.spec }, ...(chooser ? { chooser } : {}) } },
    config,
  );
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function WatchRoute() {
  const [initial] = useState(() =>
    choiceFromQuery(
      window.location.search,
      { a: deckById(getHome().deck)?.id ?? DECKS[0]!.id, b: defaultB() },
      (id) => !!deckById(id),
    ),
  );
  const [choice, setChoice] = useState<WatchChoice>(initial);
  const [ctl, setCtl] = useState<GameController | null>(null);
  const [seed, setSeed] = useState<number | null>(null);
  const [side, setSide] = useState<PlayerId>('p1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flags, setFlags] = useState<Map<number, Flag>>(new Map());
  const [copied, setCopied] = useState(false);
  /** On the mat the panel is a drawer; it stays open as the board turns to the other side. */
  const [open, setOpen] = useState(false);
  /** What Play runs at; it stays as the board turns, too. */
  const [pace, setPace] = useState<Pace>(0.5);
  /** The game whose versus intro is on screen; it has not started yet. */
  const [intro, setIntro] = useState<GameController | null>(null);

  const begin = (c: WatchChoice, s: number) => {
    setChoice(c);
    setLoading(true);
    setError(null);
    startWatch(c, s)
      .then((next) => {
        setCtl((old) => {
          old?.dispose();
          return next;
        });
        setSeed(s);
        if (s !== seed) setPace(0.5);
        setSide('p1');
        setFlags(new Map());
        setOpen(false);
        // The address names this game, so a reload or a shared link sets it up again.
        // The intro is decided before the address is rewritten (it may carry intro=0).
        const withIntro = introWanted();
        window.history.replaceState(null, '', `${window.location.pathname}${queryOf(c, s)}`);
        if (withIntro) setIntro(next);
        else next.start();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  };
  const started = useRef(false);
  useEffect(() => {
    if (initial.start && !started.current) {
      started.current = true;
      begin(initial, initial.seed ?? seedNow());
    }
    // Autostart once, from the address only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => ctl?.dispose(), [ctl]);
  useEffect(() => {
    document.title = ctl ? 'Watching the AI · OPTCG Sim' : 'Watch the AI · OPTCG Sim';
  }, [ctl]);
  // The panel's side switch moves the screen's seat; the board remounts on it.
  useEffect(() => {
    if (!ctl) return;
    return ctl.subscribe(() => setSide(ctl.me));
  }, [ctl]);

  const header = useMemo(() => {
    if (!ctl || seed === null) return null;
    return (): WatchHeader => {
      const v = ctl.session.view('p1');
      const r = v.result;
      // The view does not name the first player: turn 1's Main Phase belongs to them.
      const firstPlayer = ctl.decisions.find((d) => d.turn === 1 && d.kind === 'main')?.seat;
      const A = deckById(choice.a)!;
      const B = deckById(choice.b)!;
      return {
        names: ctl.config.names,
        decks: { p1: { id: A.id, title: deckTitle(A) }, p2: { id: B.id, title: deckTitle(B) } },
        tiers: { p1: choice.tierA, p2: choice.tierB },
        seed,
        repeatable: choice.repeatable,
        first: firstPlayer ?? null,
        status: r
          ? 'winner' in r
            ? `${ctl.config.names[r.winner]} won on turn ${v.turn.number}`
            : `A draw on turn ${v.turn.number}`
          : `In progress, turn ${v.turn.number}`,
        url: `${window.location.origin}${window.location.pathname}${queryOf(choice, seed)}&start=1`,
      };
    };
  }, [ctl, seed, choice]);

  if (ctl && intro === ctl) {
    const side = (id: string, seat: PlayerId, tier: WatchChoice['tierA']): VersusSide => {
      const d = deckById(id);
      const leader = d ? ctl.cards.get(d.spec.leader) : undefined;
      return {
        who: `${ctl.config.names[seat]} · ${tierWord(tier)} AI`,
        leader,
        deck: d ? deckTitle(d) : '',
        facts: leaderFacts(leader).slice(1),
        ...(d ? { list: { main: d.spec.main, id: d.id, lookup: (c) => ctl.cards.get(c) } } : {}),
      };
    };
    return (
      <Suspense fallback={<main className="vs" id="main" aria-busy="true" />}>
        <VersusIntro
          sides={[side(choice.a, 'p1', choice.tierA), side(choice.b, 'p2', choice.tierB)]}
          onDone={() => {
            setIntro(null);
            ctl.start();
          }}
        />
      </Suspense>
    );
  }
  if (ctl && header) {
    const setFlag = (index: number, note: string | null) =>
      setFlags((old) => {
        const next = new Map(old);
        if (note === null) next.delete(index);
        else next.set(index, { index, note });
        return next;
      });
    return (
      <WatchGame
        key={`${seed}:${side}`}
        ctl={ctl}
        open={open}
        setOpen={setOpen}
        pace={pace}
        setPace={setPace}
        onHome={() => {
          ctl.dispose();
          setCtl(null);
          navigate('/');
        }}
        onRematch={() => begin(choice, seedNow())}
        flags={flags}
        setFlag={setFlag}
        copied={copied}
        onCopy={() => {
          const text = notesText(header(), decisionRows(ctl), [...flags.values()]);
          void navigator.clipboard?.writeText(text).then(
            () => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            },
            () => download(`watch-notes-${seed}.md`, text),
          );
        }}
        onDownload={() =>
          download(
            `watch-${seed}.json`,
            JSON.stringify(
              watchFile(
                header(),
                decisionRows(ctl),
                [...flags.values()],
                ctl.session.exportRecord(),
              ),
              null,
              1,
            ),
          )
        }
        onAgain={() => begin(choice, seed!)}
        onNewSeed={() => begin({ ...choice, seed: undefined }, seedNow())}
        onChange={() => {
          ctl.dispose();
          setCtl(null);
        }}
      />
    );
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <WatchSetup
        initial={choice}
        loading={loading}
        error={error}
        onStart={(c) => begin(c, c.seed ?? seedNow())}
      />
      <Footer />
    </div>
  );
}

/** The game and its panel: in the rail, or over the mat in playmat mode. */
function WatchGame({
  ctl,
  open,
  setOpen,
  pace,
  setPace,
  onHome,
  onRematch,
  ...panel
}: {
  /** The panel is open over the mat. */
  open: boolean;
  setOpen: (open: boolean) => void;
  onHome: () => void;
  onRematch: () => void;
} & Omit<ComponentProps<typeof WatchPanel>, 'playback'>) {
  useSyncExternalStore(ctl.subscribe, ctl.getVersion);
  // The pace the game goes back to on Play is the last one chosen.
  const { speed } = ctl;
  useEffect(() => {
    if (speed !== 'step') setPace(speed);
  }, [speed, setPace]);
  // New with the drawer open: the board has just turned, by the panel's own button. It keeps the focus.
  const turned = useRef(open);
  useEffect(() => {
    if (turned.current)
      document
        .querySelector<HTMLElement>('[data-testid="watch-flip"]')
        ?.focus({ preventScroll: true });
  }, []);
  const controls = playback(ctl, pace);
  const { onAgain, onNewSeed, onChange } = panel;
  return (
    <Game
      ctl={ctl}
      playmat
      onHome={onHome}
      onNewGame={onChange}
      onRematch={onRematch}
      midCaption={() => {
        const r = decisionRows(ctl).at(-1);
        if (!r) return null;
        return {
          move: `${ctl.config.names[r.seat]}: ${r.text || actionWords(r)}`,
          why: r.explanation?.claim ?? '',
          mine: r.seat === ctl.me,
        };
      }}
      watch={{ playback: controls, open, setOpen, onAgain, onNewSeed, onChange }}
      studyRail={
        <WatchPanel ctl={ctl} {...panel} playback={controls} pace={pace} setPace={setPace} />
      }
    />
  );
}

function WatchSetup({
  initial,
  loading,
  error,
  onStart,
}: {
  initial: WatchChoice;
  loading: boolean;
  error: string | null;
  onStart: (c: WatchChoice) => void;
}) {
  const [a, setA] = useState(initial.a);
  const [b, setB] = useState(initial.b);
  const [tierA, setTierA] = useState<AiTier>(initial.tierA);
  const [tierB, setTierB] = useState<AiTier>(initial.tierB);
  const [first, setFirst] = useState(initial.first);
  const [seed, setSeed] = useState(initial.seed !== undefined ? String(initial.seed) : '');
  const [repeatable, setRepeatable] = useState(initial.repeatable);
  const tierPicker = (label: string, name: string, v: AiTier, set: (t: AiTier) => void) => (
    <>
      <div className="radio-list" role="radiogroup" aria-label={label}>
        <p className="field-label">{label}</p>
        {WATCH_TIERS.map((t) => (
          <label key={t} className="check">
            <input type="radio" name={name} checked={v === t} onChange={() => set(t)} />
            <span>
              <b>{tierWord(t)}</b>
            </span>
          </label>
        ))}
      </div>
      <More label="About the AI strengths">
        <ul>
          {WATCH_TIERS.map((t) => (
            <li key={t}>
              <b>{tierWord(t)}</b>: {TIER_ABOUT[t]}
            </li>
          ))}
        </ul>
      </More>
    </>
  );
  const A = deckById(a);
  const B = deckById(b);
  const firstWords = {
    roll: 'Roll for who chooses first',
    a: 'Side A chooses first or second',
    b: 'Side B chooses first or second',
  }[first];
  return (
    <main className="page setup" id="main">
      <h1>Watch the AI</h1>
      <p className="lede">The AI plays both decks; you see both hands and its reasons.</p>
      <SetupFlow
        title="This game"
        startLabel="Start watching"
        busy={loading}
        canStart={!loading}
        onStart={() =>
          onStart({
            a,
            b,
            tierA,
            tierB,
            first,
            ...(/^\d+$/.test(seed) ? { seed: Number(seed) } : {}),
            repeatable,
          })
        }
        rows={[
          {
            step: 'a',
            label: 'Side A (at the bottom)',
            data: a,
            value: `${A ? deckTitle(A) : 'Not found'} · ${tierWord(tierA)}`,
          },
          {
            step: 'b',
            label: 'Side B',
            data: b,
            value: `${B ? deckTitle(B) : 'Not found'} · ${tierWord(tierB)}`,
          },
          {
            step: 'game',
            label: 'Game options',
            data: first,
            value: [
              firstWords,
              repeatable ? 'repeatable' : 'timed search',
              seed ? `seed ${seed}` : 'a new seed',
            ].join(' · '),
          },
        ]}
        steps={[
          {
            id: 'a',
            title: 'Side A',
            body: (
              <>
                <DeckPicker
                  legend="Side A’s deck"
                  name="a"
                  value={a}
                  onChange={setA}
                  problems={[]}
                  compact
                />
                {tierPicker('Side A’s AI', 'ta', tierA, setTierA)}
              </>
            ),
          },
          {
            id: 'b',
            title: 'Side B',
            body: (
              <>
                <DeckPicker
                  legend="Side B’s deck"
                  name="b"
                  value={b}
                  onChange={setB}
                  problems={[]}
                  compact
                />
                {tierPicker('Side B’s AI', 'tb', tierB, setTierB)}
              </>
            ),
          },
          {
            id: 'game',
            title: 'Game options',
            body: (
              <>
                <div
                  className="radio-list"
                  role="radiogroup"
                  aria-label="Who chooses first or second"
                >
                  <p className="field-label">Who chooses first or second</p>
                  {(
                    [
                      ['roll', 'Roll for it', 'the seeded roll decides who chooses'],
                      ['a', 'Side A chooses', ''],
                      ['b', 'Side B chooses', ''],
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
                    checked={repeatable}
                    onChange={(e) => setRepeatable(e.target.checked)}
                  />
                  <span>
                    Repeatable <span className="subtle">· the same seed plays the same game</span>
                  </span>
                </label>
                <More label="About Repeatable">
                  <p>
                    On: the AI searches a fixed amount, so the same seed plays the same game (and it
                    is the AI our batch tests run). Off: it searches for a fixed time, as in a game.
                  </p>
                </More>
                <label className="field">
                  <span>Seed (optional)</span>
                  <input
                    className="input"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value.replace(/\D/g, ''))}
                    name="seed"
                    placeholder="a new one each game"
                  />
                </label>
              </>
            ),
          },
        ]}
        notices={
          error && (
            <p className="notice warning-notice" role="alert">
              Couldn’t start: {error}
            </p>
          )
        }
        below={
          <More label="How watching works">
            <p>
              Each side sees only its own cards, as in a real game. Flag the moves that look wrong,
              add a note, and copy the notes to share: the seed and the move number find the exact
              position again.
            </p>
          </More>
        }
      />
    </main>
  );
}
