/**
 * `/play`: game setup (flows F3a), then the board. Lazy-loaded so the engine, the AI client and the
 * board stay out of the initial bundle.
 */
import { diceAhead } from './dice/load.ts';
import { diceWanted, introWanted, leaderFacts, type VersusSide } from './intro/wanted.ts';
// The intro's screen loads when a game starts (follow-up plan: room on the Play page).
const VersusIntro = lazy(() => import('./intro/VersusIntro.tsx'));
import { deckTitle } from '../decks/names.ts';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerId } from '@optcg/engine';
import type { SessionRecord } from '../session/index.ts';
import type { GameMeta } from '../store/types.ts';
import { Footer } from '../Footer.tsx';
import { GameArt } from '../art/index.ts';
import { Header } from '../Header.tsx';
import { navigate } from '../router.tsx';
import { GameController, type GameConfig, type Speed } from './game/controller.ts';
import { Game } from './game/Game.tsx';
import { loadMatAhead } from './mat/loadMat.ts';
import { getHome } from '../decks/homeDeck.ts';
import { theirArt } from '../decks/theirArt.ts';
import { hasReady, takeReady, vsOver } from './handoff.ts';
import { fromUrl, type SetupChoice } from './setup/choice.ts';
import { archetypeOf, SEALED, deckById, deckByLeader, loadCards } from './setup/decks.ts';
import { savedDeck } from '../decks/store.ts';
import { parseSealedDeckId, poolArt } from '../sealed/model.ts';
import { sealedEvent } from '../sealed/store.ts';
import { priorCardIds } from '@optcg/ai';
import { applyFirstGame } from '../tutorial/preset.ts';
import { gameSaver, metaFrom, type SaveSource } from './save-game.ts';
import './play.css';

// The review opens after a game ends, so it is fetched then: the game itself does not carry it
// (the Play route's bundle cap, scripts/bundle-budget.ts; DECISIONS 2026-12-04).
const ReviewScreen = lazy(() =>
  import('./review/ReviewFlow.tsx').then((m) => ({ default: m.ReviewScreen })),
);

// The face-off comes from Home already read, or is asked for here: a board does not wait for it.
const FaceOff = lazy(() => import('./faceoff/FaceOff.tsx').then((m) => ({ default: m.FaceOff })));

loadMatAhead();

/** A deck's name as it is saved with a game: the Leader and the build (decks/names.ts). */
const titleOf = (id: string): string | undefined => {
  const d = deckById(id);
  return d ? (d.title ?? d.name) : undefined;
};

/** The save seam's view of a controller (M8 WP0). */
export function sourceOf(
  ctl: GameController,
  deckName?: string,
  decks?: { myDeck: string; theirDeck: string },
): SaveSource {
  const opponentArchetype = decks ? archetypeOf(decks.theirDeck) : undefined;
  const leaderOf = (p: PlayerId) => {
    const id = ctl.session.view(p).zones[p].leader[0]?.card;
    return (id && ctl.cards.get(id)?.name) || '';
  };
  return {
    mode: ctl.config.mode,
    me: ctl.me,
    tier: ctl.config.tier,
    result: ctl.session.view('p1').result,
    record: () => ctl.session.exportRecord(),
    leaderOf,
    ...(deckName ? { deckName } : {}),
    ...(decks ? { myDeck: decks.myDeck } : {}),
    ...(opponentArchetype ? { opponentArchetype } : {}),
    turn: () => ctl.session.view('p1').turn.number,
  };
}

function seedNow(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0]! % 2147483647;
}

export async function startGame(choice: SetupChoice): Promise<GameController> {
  const names: Record<PlayerId, string> =
    choice.opponent === 'hotseat'
      ? { p1: choice.names[0] || 'Player 1', p2: choice.names[1] || 'Player 2' }
      : { p1: 'You', p2: '' };
  const config: GameConfig = {
    mode: choice.opponent === 'hotseat' ? 'hotseat' : 'ai',
    human: 'p1',
    names,
    tier: choice.opponent === 'hotseat' ? 'pirate' : choice.opponent,
    autoSkip: choice.autoSkip,
    alwaysSkip: choice.alwaysSkip,
    speed: choice.speed,
    startPaused: choice.paused ?? false,
    ...(choice.aiBudgets ? { aiBudgets: choice.aiBudgets } : {}),
  };
  if (choice.scenario) {
    // (Only a link asks for one: they are not part of the page.)
    const { scenarioCardIds, scenarioFrom } = await import('./setup/named.ts');
    const sc = scenarioFrom(choice.scenario);
    const { mode, ...named } = sc;
    // A seed in the address replaces the scenario's own (the same position, other AI choices).
    const spec = choice.seed !== undefined ? { ...named, seed: choice.seed } : named;
    const p1Leader = typeof sc.p1.leader === 'string' ? sc.p1.leader : sc.p1.leader.card;
    const p2Leader = typeof sc.p2.leader === 'string' ? sc.p2.leader : sc.p2.leader.card;
    // The AI's own list (its decklist, or its archetype's first list), and the public prior for
    // the human's Leader (ARCHITECTURE §4.3).
    const aiDeck = sc.p2.decklist ?? deckByLeader(p2Leader)?.spec.main ?? [];
    // The player's own list, for the coach's hint (the player's own data, never the AI's worker).
    const myDeck = sc.p1.decklist ?? deckByLeader(p1Leader)?.spec.main ?? [];
    const cards = await loadCards([
      ...scenarioCardIds(sc),
      ...aiDeck,
      ...myDeck,
      ...priorCardIds(p1Leader),
      // The public prior for their Leader: the lethal detector’s biggest Counter (ARCHITECTURE §4.4).
      ...priorCardIds(p2Leader),
    ]);
    config.mode = mode;
    config.aiCardIds = [
      ...scenarioCardIds({ ...sc, p1: { leader: sc.p2.leader }, p2: sc.p2 }),
      ...aiDeck,
    ];
    config.aiDeck = aiDeck;
    config.myDeck = myDeck;
    if (mode === 'hotseat')
      config.names = { p1: choice.names[0] || 'Player 1', p2: choice.names[1] || 'Player 2' };
    else
      config.names.p2 =
        cards.get(typeof spec.p2.leader === 'string' ? spec.p2.leader : spec.p2.leader.card)
          ?.name ?? 'Opponent';
    return new GameController(cards, { scenario: spec }, config);
  }
  const mineDeck = deckById(choice.myDeck)!;
  const theirDeck = deckById(choice.theirDeck)!;
  const cards = await loadCards([
    mineDeck.spec.leader,
    ...mineDeck.spec.main,
    theirDeck.spec.leader,
    ...theirDeck.spec.main,
    // The AI's public prior for the human's Leader (ARCHITECTURE §4.3).
    ...priorCardIds(mineDeck.spec.leader),
    // And for theirs: the lethal detector's biggest Counter (ARCHITECTURE §4.4).
    ...priorCardIds(theirDeck.spec.leader),
  ]);
  // A sealed opponent goes by its name in the event (both sides have the same Leader).
  if (config.mode === 'ai')
    config.names.p2 =
      theirDeck.archetype === SEALED
        ? theirDeck.name
        : (cards.get(theirDeck.leader)?.name ?? 'Opponent');
  config.aiCardIds = [theirDeck.spec.leader, ...theirDeck.spec.main];
  config.aiDeck = theirDeck.spec.main;
  config.myDeck = mineDeck.spec.main;
  const opened = parseSealedDeckId(choice.myDeck);
  const event = opened ? sealedEvent(opened.eventId) : undefined;
  // A sealed event's round: the printings you opened.
  const pool = event ? poolArt(event, cards) : {};
  const mineArt = { ...pool, ...savedDeck(choice.myDeck)?.art };
  const theirs = { ...pool, ...theirArt(theirDeck.id, theirDeck.spec.leader) };
  config.art = { p1: mineArt, p2: theirs, any: { ...theirs, ...mineArt } };
  const chooser: PlayerId | undefined =
    choice.first === 'me' ? 'p1' : choice.first === 'opp' ? 'p2' : undefined;
  const ctl = new GameController(
    cards,
    {
      setup: {
        seed: choice.seed ?? seedNow(),
        decks: { p1: mineDeck.spec, p2: theirDeck.spec },
        ...(chooser ? { chooser } : diceWanted() ? { dice: true as const } : {}),
        // A sealed event's round: both decks are 40 cards on the event Leader, and the engine
        // checks them as sealed decks (the format is saved with the game, so it replays).
        ...(mineDeck.archetype === SEALED && theirDeck.archetype === SEALED
          ? { format: 'sealed' as const }
          : {}),
      },
    },
    config,
  );
  // The dice load during the versus intro.
  if (ctl.opening()) diceAhead();
  // The first full game after the tutorial (flows F2 step 6): Learner verbosity and the tier-1
  // lethal detector always on, for this one game. They are set on the loaded profile in memory;
  // nothing is saved unless the player changes a coach setting (which saves the whole profile).
  if (choice.firstGame) ctl.coach.profile = applyFirstGame(ctl.coach.profile);
  return ctl;
}

export default function PlayRoute() {
  const [ctl, setCtl] = useState<GameController | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const last = useRef<SetupChoice | null>(null);
  /** The game whose versus intro is on screen; it has not started yet. */
  const [intro, setIntro] = useState<{
    ctl: GameController;
    mine: string;
    theirs: string;
  } | null>(null);
  // The finished game is being reviewed (learning-ui §4): a copy of its record, taken once, is read
  // (M8 WP6), so the screen does not depend on the controller that played it.
  const [reviewing, setReviewing] = useState<{
    record: SessionRecord;
    meta: GameMeta;
    id: string | null;
  } | null>(null);
  const openReview = (c: GameController) => {
    const record = c.session.exportRecord();
    const src = sourceOf(
      c,
      last.current ? titleOf(last.current.myDeck) : undefined,
      // A scenario plays its own decks, not the ones Setup named.
      last.current && !last.current.scenario ? last.current : undefined,
    );
    setReviewing({
      record,
      meta: metaFrom(src, record, Date.now()),
      id: gameSaver.idOf(c) ?? null,
    });
  };

  /** `pressed`: Play was pressed on the face-off, which is the versus screen already. */
  const begin = (choice: SetupChoice, pressed = false) => {
    const since = performance.now();
    last.current = choice;
    setLoading(true);
    setError(null);
    startGame(choice)
      .then(async (c) => {
        if (pressed) await vsOver(since);
        if (!here.current) return c.dispose();
        setCtl((old) => {
          old?.dispose();
          return c;
        });
        setReviewing(null);
        // A game from its start opens with the versus intro and starts when that ends (slice
        // 16). A set position (a scenario) and a link with intro=0 go straight to the board.
        if (!pressed && !choice.scenario && introWanted())
          setIntro({ ctl: c, mine: choice.myDeck, theirs: choice.theirDeck });
        else c.start();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  };

  const here = useRef(true);
  // A game the home screen made, or one the address starts by itself, once per visit.
  const [taking, setTaking] = useState(hasReady);
  const started = useRef(false);
  useLayoutEffect(() => {
    here.current = true;
    if (!started.current) {
      started.current = true;
      const made = takeReady();
      const url = fromUrl();
      if (made) {
        last.current = made.choice;
        // Once, before the first paint: the page opens on the game's board, never on the setup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCtl(made.ctl);
        setTaking(false);
        made.ctl.start();
      } else if (url.start) {
        setLoading(true);
        import('./faceoff/model.ts').then(
          ({ opening }) => {
            if (!here.current) return;
            const o = opening(url, getHome());
            begin({
              first: 'roll',
              names: ['Player 1', 'Player 2'],
              autoSkip: true,
              alwaysSkip: false,
              speed: 1,
              seed: undefined,
              ...url,
              myDeck: o.myDeck,
              theirDeck: o.theirDeck!,
              opponent: o.hot ? 'hotseat' : o.tier,
            });
          },
          (e: unknown) => {
            setError(e instanceof Error ? e.message : String(e));
            setLoading(false);
          },
        );
      }
    }
    return () => {
      here.current = false;
    };
    // Once, from what is there when the page opens.
  }, []);

  useEffect(() => () => ctl?.dispose(), [ctl]);

  // The save seam: a finished game against the AI is saved once (WP5 swaps the store for IndexedDB).
  useEffect(() => {
    if (!ctl) return;
    const save = () => {
      const deck = last.current ? titleOf(last.current.myDeck) : undefined;
      void gameSaver.observe(
        ctl,
        sourceOf(ctl, deck, last.current && !last.current.scenario ? last.current : undefined),
      );
    };
    save();
    return ctl.subscribe(save);
  }, [ctl]);

  useEffect(() => {
    document.title = ctl ? 'Game · OPTCG Sim' : 'Play · OPTCG Sim';
  }, [ctl]);

  const goHome = () => {
    ctl?.dispose();
    setCtl(null);
    setReviewing(null);
    // A sealed event's round goes back to the event, where the result is waiting.
    navigate(last.current?.myDeck.startsWith('sealed:') ? '/sealed' : '/');
  };
  if (ctl && reviewing) {
    return (
      <Suspense fallback={<main className="page" id="main" aria-busy="true" />}>
        <ReviewScreen
          gameId={reviewing.id}
          record={reviewing.record}
          meta={reviewing.meta}
          cards={ctl.cards}
          backLabel="Back to the board"
          onBack={() => setReviewing(null)}
          onHome={goHome}
        />
      </Suspense>
    );
  }
  if (ctl && intro?.ctl === ctl) {
    const mine = deckById(intro.mine);
    const theirs = deckById(intro.theirs);
    const side = (d: typeof mine, who: string): VersusSide => {
      const leader = d ? ctl.cards.get(d.spec.leader) : undefined;
      return {
        who,
        leader,
        deck: d ? deckTitle(d) : '',
        facts: leaderFacts(leader).slice(1),
        ...(d ? { list: { main: d.spec.main, id: d.id, lookup: (id) => ctl.cards.get(id) } } : {}),
      };
    };
    const hot = ctl.config.mode === 'hotseat';
    const tier = ctl.config.tier;
    return (
      <Suspense fallback={<main className="vs" id="main" aria-busy="true" />}>
        <GameArt art={ctl.config.art}>
          <VersusIntro
            sides={[
              side(mine, hot ? ctl.config.names.p1 : 'You'),
              side(
                theirs,
                hot ? ctl.config.names.p2 : `${tier[0]!.toUpperCase()}${tier.slice(1)} AI`,
              ),
            ]}
            onDone={() => {
              setIntro(null);
              ctl.start();
            }}
          />
        </GameArt>
      </Suspense>
    );
  }
  if (ctl) {
    return (
      <Game
        key={ctl.session.seed + ':' + String(ctl.config.mode)}
        ctl={ctl}
        playmat
        {...(ctl.config.mode === 'ai' ? { onReview: () => openReview(ctl) } : {})}
        onHome={goHome}
        onNewGame={() => {
          ctl.dispose();
          setCtl(null);
        }}
        onRematch={() => {
          // Same decks and opponent, a new seed; the loser of this game chooses first (flows F15).
          const r = ctl.view().result;
          const prev = last.current!;
          const loser: PlayerId | null =
            r && 'winner' in r ? (r.winner === 'p1' ? 'p2' : 'p1') : null;
          begin({
            ...prev,
            seed: undefined,
            first: loser === 'p1' ? 'me' : loser === 'p2' ? 'opp' : prev.first,
          });
        }}
      />
    );
  }
  if (taking) return null;
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <Suspense fallback={<main className="fo" id="main" aria-busy="true" />}>
        <FaceOff onStart={(c) => begin(c, true)} starting={loading} error={error} />
      </Suspense>
      <Footer />
    </div>
  );
}

export type { Speed };
