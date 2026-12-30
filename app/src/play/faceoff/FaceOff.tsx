/**
 * The face-off (design 2026-12-28): this deck against that deck, and Play. It is the home page and
 * the Play page. Changing a deck or the opponent happens here too: that side grows, and the other
 * becomes the list (Panel.tsx). What it opens with and what it lists is in model.ts.
 */
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { Artwork, Card } from '@optcg/cards';
import { artworkIn, CardFace, useDefaultArts, type ArtMap } from '../../art/index.ts';
import { usePlaymatMode } from '../../art/playmatMode.ts';
import { DEFAULT_MAIN } from '../../decks/mainDeck.ts';
import { theirArt, useTheirArts } from '../../decks/theirArt.ts';
import { getHome, pickDeck, pickOpponent, pickTier } from '../../decks/homeDeck.ts';
import { inStandard } from '../../decks/legality.ts';
import { isStarterDeck } from '../../decks/starter.ts';
import { savedDeck, savedDecks, subscribeDecks } from '../../decks/store.ts';
import { hasJoined, subscribeGroup } from '../../friends/membership.ts';
import { Link } from '../../router.tsx';
import { focusLateHeading } from '../../shell/RouteFocus.tsx';
import { OfflineLine } from '../../shell/OfflineLine.tsx';
import type { GameSummary } from '../../store/types.ts';
import { useGames } from '../../store/useGames.ts';
import type { Tier } from '../../train/model.ts';
import { lessonCredit, loadProgress, loadWelcome, STEP_COUNT } from '../../tutorial/progress.ts';
import { checkSetupDeck } from '../setup/check.ts';
import { fromUrl, withChoice, type SetupChoice } from '../setup/choice.ts';
import {
  automationLine,
  deckById,
  deckFormat,
  loadCardsReport,
  SAVED,
  sealedPoolOf,
  type DeckOption,
} from '../setup/decks.ts';
import { fly, look, settle } from './fly.ts';
import { deckWords, homeLine, kaido, opening, rivalName, suggestOpponent } from './model.ts';
import { DeckPanel, OptionsPanel, type Options } from './Panel.tsx';
import { usePanel } from './usePanel.ts';
import { Versions, type Worn } from './Versions.tsx';
import './faceoff.css';

type Loaded = { key: string; cards: ReadonlyMap<string, Card>; unavailable: ReadonlySet<string> };

export function FaceOff({
  onStart,
  starting,
  error,
  newPlayer = false,
}: {
  onStart: (c: SetupChoice) => void;
  /** The game is loading: Play has become VS, and nothing else can be pressed. */
  starting: boolean;
  error: string | null;
  /** The first visit was answered with "Yes, start a game": against Kaido, for this visit. */
  newPlayer?: boolean;
}) {
  const [url] = useState(fromUrl);
  // This page is fetched on its own, after the route's change of focus looked for its heading.
  useEffect(focusLateHeading, []);
  /** Something was chosen here, so the address no longer says what is on the screen. */
  const [touched, setTouched] = useState(false);
  const [first] = useState(() => {
    const o = opening(url, getHome());
    return newPlayer ? { ...o, theirDeck: o.theirDeck ?? kaido() } : o;
  });
  const [mineId, setMineId] = useState(first.myDeck);
  /** Null until somebody picks: the next matchup, which follows the deck and the games. */
  const [pickedId, setPickedId] = useState(first.theirDeck);
  const [tier, setTier] = useState<Tier>(first.tier);
  const [hot, setHot] = useState(first.hot);
  const [names, setNames] = useState<[string, string]>(url.names ?? ['Player 1', 'Player 2']);
  const [options, setOptions] = useState<Options>({
    first: url.first ?? 'roll',
    autoSkip: url.autoSkip ?? true,
    alwaysSkip: url.alwaysSkip ?? false,
    seed: url.seed !== undefined ? String(url.seed) : '',
  });

  // Saved decks change in the builder, or in another tab.
  useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
  const games = useGames();
  const mine = deckById(mineId) ?? deckById(DEFAULT_MAIN)!;
  // Nobody's pick waits for the games: the opponent must not change after it was shown.
  const settled = pickedId !== null || games !== null;
  const theirs =
    (pickedId !== null ? deckById(pickedId) : undefined) ??
    deckById(suggestOpponent(mine.id, games ?? []))!;

  // ---- the two decks' cards, and whether they can be played ----
  // Keyed on the lists, not only the ids: a saved deck can change under its id.
  const keyOf = (d: DeckOption) => `${d.id}|${d.spec.leader}|${d.spec.main.join(',')}`;
  const key = settled ? `${keyOf(mine)}//${keyOf(theirs)}` : keyOf(mine);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  useEffect(() => {
    let alive = true;
    const ids = key.split('//').flatMap((k) => {
      const [, leader, main] = k.split('|') as [string, string, string];
      return [leader, ...main.split(',').filter(Boolean)];
    });
    loadCardsReport(ids).then(
      (r) => alive && setLoaded({ key, ...r }),
      () => alive && setLoaded({ key, cards: new Map(), unavailable: new Set(ids) }),
    );
    return () => {
      alive = false;
    };
  }, [key, attempt]);
  const ready = settled && loaded?.key === key;
  const cards = loaded?.cards ?? NO_CARDS;
  const check = (d: DeckOption) =>
    ready
      ? checkSetupDeck(d.spec, cards, loaded.unavailable, deckFormat(d.id), sealedPoolOf(d.id))
      : { unavailable: [], problems: [] };
  const checks = [check(mine), check(theirs)] as const;
  const playable = checks.every((c) => !c.unavailable.length && !c.problems.length);

  // ---- the lists ----
  const page = useRef<HTMLElement>(null);
  const seen = useRef<ReturnType<typeof look>>(null);
  const { panel, open, close } = usePanel(() => {
    seen.current = look(page.current);
  });
  useLayoutEffect(() => {
    fly(page.current, seen.current);
    seen.current = null;
  }, [panel]);
  useEffect(() => settle, []);
  const opener = useRef<HTMLElement | null>(null);
  /** The list was opened from Other ways to play, which is not on the page while a list is. */
  const fromWays = useRef(false);
  const changeMine = useRef<HTMLButtonElement>(null);
  const changeTheirs = useRef<HTMLButtonElement>(null);
  const ways = useRef<HTMLButtonElement>(null);
  const was = useRef(panel);
  useEffect(() => {
    if (was.current === panel) return;
    const from = was.current;
    was.current = panel;
    if (panel) {
      // On a small phone the list is below the card: focus alone would leave the page scrolled past it.
      document.getElementById('fo-panel-h')?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      return;
    }
    const back = fromWays.current
      ? ways.current
      : opener.current?.isConnected
        ? opener.current
        : from === 'mine'
          ? changeMine.current
          : changeTheirs.current;
    opener.current = null;
    fromWays.current = false;
    back?.focus();
  }, [panel]);
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // Escape empties a search first.
      if (e.target instanceof HTMLInputElement && e.target.type === 'search' && e.target.value)
        return;
      e.preventDefault();
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const choice = (): SetupChoice => ({
    myDeck: mine.id,
    theirDeck: theirs.id,
    opponent: hot ? 'hotseat' : tier,
    first: options.first,
    names,
    autoSkip: options.autoSkip,
    alwaysSkip: options.alwaysSkip,
    speed: url.speed ?? 1,
    seed: options.seed ? Number(options.seed) : undefined,
    ...(url.scenario ? { scenario: url.scenario } : {}),
    // The first game's coach stays for this game whatever is changed here.
    ...(url.firstGame ? { firstGame: true } : {}),
    ...(url.paused ? { paused: true } : {}),
    ...(url.aiBudgets ? { aiBudgets: url.aiBudgets } : {}),
  });

  // On `/play` the address follows what is chosen here, the open list's entry and the page's own.
  // (`/` names no decks: it opens with the remembered ones.)
  const said = touched && settled ? withChoice(window.location.search, choice()) : null;
  useEffect(() => {
    if (
      said !== null &&
      /\/play$/.test(window.location.pathname) &&
      said !== window.location.search
    )
      window.history.replaceState(window.history.state, '', window.location.pathname + said);
  }, [said, panel]);

  // Only what is picked here is remembered, and nothing of a game for two on this device.
  const pickMine = (id: string) => {
    setTouched(true);
    setMineId(id);
    if (!hot) pickDeck(id);
  };
  const pickTheirs = (id: string) => {
    setTouched(true);
    setPickedId(id);
    if (!hot) pickOpponent(id);
  };

  const opponent = hot ? 'hotseat' : tier;
  const who = [hot ? names[0] || 'Player 1' : 'You', rivalName(opponent, names)] as const;
  const words = [deckWords(mine, cards), deckWords(theirs, cards)] as const;
  const changing = panel === null ? null : panel === 'mine' ? 'mine' : 'theirs';
  const change = (seat: 'mine' | 'theirs', from: HTMLElement) => {
    opener.current = from;
    open(seat);
  };
  // (A version chosen here, or in another tab, is drawn at once.)
  useDefaultArts();
  useTheirArts();
  const wornBy = (d: DeckOption, own: ArtMap): Worn | undefined => {
    const leader = cards.get(d.leader);
    return leader && { deckId: d.id, leader, art: artworkIn(leader, own) };
  };
  const worn = [
    wornBy(mine, savedDeck(mine.id)?.art ?? {}),
    settled ? wornBy(theirs, theirArt(theirs.id, theirs.leader)) : undefined,
  ] as const;
  const side = (seat: 'mine' | 'theirs') => {
    const k = seat === 'mine' ? 0 : 1;
    const deck = k ? theirs : mine;
    const known = k === 0 || settled;
    return (
      <Side
        seat={seat}
        who={who[k]}
        deck={known ? deck : undefined}
        leader={known ? cards.get(deck.leader) : undefined}
        name={known ? words[k].name : ''}
        build={known ? words[k].build : ''}
        note={
          ready && isStarterDeck(deck) && !inStandard(deck, cards)
            ? 'Not Standard-legal'
            : undefined
        }
        check={checks[k]}
        changing={changing === seat}
        art={worn[k]?.art}
        theirs={worn[1]}
        onRetry={() => setAttempt((n) => n + 1)}
      >
        {changing === seat ? (
          <button type="button" className="btn primary fo-done" onClick={close}>
            Done
          </button>
        ) : (
          <button
            ref={k ? changeTheirs : changeMine}
            type="button"
            className="btn"
            onClick={(e) => change(seat, e.currentTarget)}
          >
            {k && !hot ? 'Change opponent' : 'Change deck'}
            {hot && <span className="sr-only">: {who[k]}</span>}
          </button>
        )}
      </Side>
    );
  };

  const list = (
    <>
      {panel && panel !== 'options' && (
        <DeckPanel
          key={panel}
          seat={panel}
          current={panel === 'mine' ? mine.id : settled ? theirs.id : ''}
          onPick={panel === 'mine' ? pickMine : pickTheirs}
          games={games}
          hot={hot}
          tier={tier}
          onTier={(t) => {
            setTouched(true);
            setTier(t);
            pickTier(t);
          }}
          names={names}
          onNames={(n) => {
            setTouched(true);
            setNames(n);
          }}
          onAi={() => {
            setTouched(true);
            setHot(false);
            document.getElementById('fo-panel-h')?.focus();
          }}
          onOptions={() => open('options')}
        />
      )}
      {panel === 'options' && (
        <OptionsPanel
          options={options}
          onChange={(o) => {
            setTouched(true);
            setOptions(o);
          }}
          hot={hot}
          names={names}
          onBack={() => open('theirs')}
          automation={([mine, theirs] as const).flatMap((d, i) =>
            ready && !checks[i]!.problems.length && !checks[i]!.unavailable.length
              ? [
                  automationLine(
                    d,
                    hot ? `${who[i]}’s deck` : i ? 'The AI’s deck' : 'Your deck',
                    cards,
                  ),
                ]
              : [],
          )}
        />
      )}
    </>
  );

  return (
    <main
      ref={page}
      className="fo"
      id="main"
      data-panel={panel ?? undefined}
      data-changing={changing ?? undefined}
      data-starting={starting || undefined}
      aria-labelledby="fo-title"
    >
      <h1 id="fo-title" className="sr-only">
        {settled ? `${words[0].name} against ${words[1].name}, ${who[1]}` : words[0].name}
      </h1>
      <div className="fo-stage" inert={starting}>
        <span className="fo-line" aria-hidden="true" />
        {url.firstGame && !panel && <FirstGame />}
        {changing !== 'theirs' && side('mine')}
        {changing === 'mine' && list}
        {/* (It is left of its side, so it is read and tabbed first.) */}
        {changing === 'theirs' && list}
        {changing !== 'mine' && side('theirs')}
        {changing === null && (
          <div className="fo-play">
            {starting ? (
              <span className="fo-plate vs" aria-hidden="true">
                VS
              </span>
            ) : (
              <button
                type="button"
                className="fo-plate"
                data-testid="play"
                disabled={!ready || !playable}
                data-wait={!ready || undefined}
                aria-label={ready ? 'Play' : 'Loading'}
                onClick={() => onStart(choice())}
              >
                Play
              </button>
            )}
            {error && (
              <p className="fo-error" role="alert">
                Couldn’t start the game: {error}
              </p>
            )}
          </div>
        )}
        {changing === null && (
          <Foot games={games}>
            <Ways
              ref={ways}
              onTwo={() => {
                fromWays.current = true;
                setTouched(true);
                setHot(true);
                open('theirs');
              }}
            />
          </Foot>
        )}
      </div>
      <p className="sr-only" role="status">
        {starting ? 'Starting the game' : ''}
      </p>
    </main>
  );
}

const noop = () => undefined;
const NO_CARDS: ReadonlyMap<string, Card> = new Map();

/** One player: the Leader, whose it is, the deck, and why it cannot be played when it cannot. */
function Side({
  seat,
  who,
  deck,
  leader,
  name,
  build,
  note,
  check,
  changing,
  art,
  theirs,
  onRetry,
  children,
}: {
  seat: 'mine' | 'theirs';
  who: string;
  /** Not there while the opponent is still being worked out: the space is held. */
  deck: DeckOption | undefined;
  leader: Card | undefined;
  name: string;
  build: string;
  /** A plain fact about the deck, no problem with it. */
  note: string | undefined;
  check: { unavailable: string[]; problems: string[] };
  changing: boolean;
  /** The version of the Leader this side wears. */
  art: Artwork | undefined;
  theirs: Worn | undefined;
  onRetry: () => void;
  children: ReactNode;
}) {
  const longest = Math.max(...name.split(/[\s]+/).map((w) => w.length), 1);
  const more = check.problems.length - 1;
  return (
    <section
      className={`fo-side ${seat}`}
      aria-label={who}
      data-testid={`side-${seat}`}
      data-deck={deck?.id}
    >
      <Spot id={deck?.id} leader={leader} art={art} failed={check.unavailable.length > 0} />
      <div className="fo-words">
        <p className="fo-who">{who}</p>
        <p
          key={deck?.id}
          className="fo-name"
          data-long={name.length > 13 || undefined}
          style={{ '--len': longest } as CSSProperties}
        >
          {name || ' '}
        </p>
        <p className="fo-build">{build || ' '}</p>
        {note && <p className="fo-build">{note}</p>}
        {check.unavailable.length > 0 && (
          <p className="fo-issue" role="alert" data-testid={`deck-unavailable-${seat}`}>
            The cards did not load.
          </p>
        )}
        {check.problems.length > 0 && (
          <p className="fo-issue" role="alert" data-testid={`deck-problems-${seat}`}>
            {check.problems[0]}
            {more > 0 && ` And ${more} more.`}
          </p>
        )}
        <div className="fo-actions">
          {check.unavailable.length > 0 && (
            <button type="button" className="btn" onClick={onRetry}>
              Retry
            </button>
          )}
          {check.problems.length > 0 && deck?.archetype === SAVED && (
            <Link className="btn" to={`/decks/${deck.id.replace(/^saved:/, '')}`}>
              Fix it
            </Link>
          )}
          {children}
        </div>
      </div>
      {changing && <Versions seat={seat} theirs={theirs} deck={deck} leader={leader} shown={art} />}
    </section>
  );
}

/**
 * The Leader's card on its rays, which are drawn from the middle of the card and go where it goes.
 * Another deck, or another printing: that card is dealt over the last one, and the rays take a
 * short turn.
 */
function Spot({
  id,
  leader,
  art,
  failed,
}: {
  id: string | undefined;
  leader: Card | undefined;
  art: Artwork | undefined;
  failed: boolean;
}) {
  type Dealt = { id: string; leader: Card; art: Artwork | undefined };
  const [dealt, setDealt] = useState<{ now?: Dealt; last?: Dealt; turns: number }>({ turns: 0 });
  // The last card stays until the next one is here to be dealt.
  if (failed && dealt.now) setDealt({ turns: dealt.turns });
  else if (id && leader && !failed) {
    const { now } = dealt;
    const other = now && (now.id !== id || now.art?.artworkId !== art?.artworkId);
    const next = { id, leader, art };
    if (other) setDealt({ now: next, last: now, turns: dealt.turns + 1 });
    else if (now?.leader !== leader) setDealt({ ...dealt, now: next });
  }
  const face = (d: Dealt, last = false) => (
    <span
      key={`${d.id}|${d.art?.artworkId}`}
      className="fo-card"
      data-last={last || undefined}
      data-dealt={(!last && dealt.turns > 0) || undefined}
    >
      {/* (The page's own picture: asked for ahead of the list's.) */}
      <CardFace card={d.leader} artwork={d.art} plates={false} onShown={noop} />
    </span>
  );
  return (
    <span className="fo-spot" aria-hidden="true">
      <span className="fo-rays" style={{ '--turns': dealt.turns } as CSSProperties}>
        <i />
      </span>
      {dealt.last && face(dealt.last, true)}
      {dealt.now ? face(dealt.now) : <span className="fo-card" />}
    </span>
  );
}

function FirstGame() {
  const mat = usePlaymatMode();
  return (
    <p className="notice fo-note" role="note" data-testid="first-game-note">
      <b>Your first full game.</b> The tutorial decks, the Rookie AI, and the coach explaining in
      full. Change it in Settings later.
      {mat &&
        ' The coach is in the side panel: turn off Playmat mode in the game’s menu to see it.'}
    </p>
  );
}

/** One line on the left, the other ways to play on the right. */
function Foot({ games, children }: { games: GameSummary[] | null; children: ReactNode }) {
  const line = useMemo(() => {
    const p = loadProgress();
    return homeLine(
      p && { step: p.step, of: STEP_COUNT },
      games,
      lessonCredit() !== null || loadWelcome() === 'tutorial-done',
    );
  }, [games]);
  return (
    <div className="fo-foot">
      <div className="fo-foot-line">
        <OfflineLine />
        {line && (
          <p data-testid="home-line" className="fo-tab">
            {line.text && <span>{line.text}</span>} <Link to={line.link.to}>{line.link.label}</Link>
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

function Ways({
  ref,
  onTwo,
}: {
  ref: React.RefObject<HTMLButtonElement | null>;
  onTwo: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // On a device that has joined a friends group; nobody else has anybody to play.
  const joined = useSyncExternalStore(subscribeGroup, hasJoined, hasJoined);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('focusin', out);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('focusin', out);
    };
  }, [open]);
  return (
    <div
      className="fo-ways"
      ref={box}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        setOpen(false);
        ref.current?.focus();
      }}
    >
      {open && (
        <ul id="fo-ways">
          {joined && (
            <li>
              <Link to="/friends">Play a friend</Link>
            </li>
          )}
          <li>
            <button type="button" onClick={onTwo}>
              Two on this device
            </button>
          </li>
          <li>
            <Link to="/sealed">Sealed event</Link>
          </li>
          <li>
            <Link to="/watch">Watch the AI</Link>
          </li>
        </ul>
      )}
      <button
        ref={ref}
        type="button"
        className="fo-ways-btn fo-tab"
        aria-expanded={open}
        aria-controls="fo-ways"
        onClick={() => setOpen(!open)}
      >
        Other ways to play
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 7.5L6 4l3.5 3.5" />
        </svg>
      </button>
    </div>
  );
}
