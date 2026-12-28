/**
 * The turn loop (ARCHITECTURE §5, board.md §5, flows F7, F11, F13, F21). It owns the session, the AI
 * worker, pacing, auto-skip, hotseat seats and the live region. Components read views from it and
 * send view actions to it; it never decides legality.
 */
import type { Card } from '@optcg/cards';
import {
  actionKey,
  donLedger,
  priorCardIds,
  rookie,
  type AiTier,
  type Explanation,
  type PracticeJudge,
  type GameInfo,
} from '@optcg/ai';
import type { Action, PlayerId, PlayerView, ProjectedView, SearchView } from '@optcg/engine';
import {
  GameSession,
  newIntentId,
  type Move,
  type SessionPort,
  type SessionRecord,
  type Start,
} from '../../session/index.ts';
import { AiClient, type AiDecision, type AiParts, type CoachPort } from './ai-client.ts';
import { BlunderGuard } from '../coach/blunder.ts';
import { Coach } from '../coach/coach.ts';
import { PoliteQueue } from './politeQueue.ts';
import { choresFrom, currentRun, stage as stageChores, type Chore } from './chores.ts';
import { activeGroups } from '../handsOn.ts';
import { readsHiddenZone, type VeiledProps } from './veiled.tsx';
import { describeMove, other, turnSummary, type LogLine, type Names } from './text.ts';

/** What a puzzle says when it ends, by judge (the lethal one keeps its L-slice words). */
const PUZZLE_WORDS: Record<PracticeJudge, { solved: string; failed: string }> = {
  'win-this-turn': {
    solved: 'you found lethal.',
    failed: 'the turn ended without a win.',
  },
  'survive-turn': {
    solved: 'you got through the turn.',
    failed: 'the game was lost before the turn ended.',
  },
  'no-counter-on-attack': {
    solved: 'you took the hit and kept your cards.',
    failed: 'you played a Counter.',
  },
  // M9 WP4: the DON!! and target judges. `mulligan` is judged by the drill shell, not by a board.
  'don-ledger': {
    solved: 'you spent your DON!! as well as the best line did.',
    failed: 'more DON!! was left unused than the best line leaves.',
  },
  'target-best': {
    solved: 'you chose the target that gets the most from the attack.',
    failed: 'another target was better.',
  },
  mulligan: { solved: 'you chose well.', failed: 'the guide chooses otherwise.' },
};

/**
 * A puzzle on a restored board (`GameConfig.restore.puzzle`). `expect` is what `don-ledger`
 * (`unusedMin`: the least DON!! the best line leaves unused) and `target-best` (`target`: the
 * handle of the card the first attack should hit) compare with. `submitLabel` (M9 WP4) renames the
 * End turn button ("Submit turn") on a drill's board.
 */
export interface PuzzleConfig {
  turn: number;
  judge?: PracticeJudge;
  expect?: { target?: string; unusedMin?: number };
  submitLabel?: string;
}

export type Speed = 'step' | 0.5 | 1 | 2 | 4;
export const SPEEDS: Speed[] = ['step', 0.5, 1, 2, 4];
export const speedLabel = (s: Speed) => (s === 'step' ? 'Step' : `${s}×`);

/**
 * Watch mode (`GameConfig.mode: 'watch'`): the AI plays both seats, each from its own worker that
 * receives only its own seat's deck and views, as in a game against a person. The screen shows
 * `GameConfig.human`'s side; nothing on it can be played.
 */
export interface WatchSides {
  /** Each seat's own main deck (what its worker is told it plays). */
  decks: Record<PlayerId, string[]>;
  /** Each seat's own card ids, Leader included (its worker's card data). */
  cardIds: Record<PlayerId, string[]>;
  tiers: Record<PlayerId, AiTier>;
}

/** One decision the AI made in watch mode, with its reason and search figures. */
export interface WatchDecision {
  /** The action index the decision was applied at. */
  index: number;
  /** The log index of the move it belongs to (a follow-up pick joins its move). */
  move: number;
  seat: PlayerId;
  kind: string;
  action: Action;
  explanation: Explanation | null;
  /** How many legal answers it had (1: forced). */
  options: number;
  ms: number;
  stats?: { rollouts: number; actions: number; planned: boolean };
  turn: number;
}

export interface GameConfig {
  mode: 'ai' | 'hotseat' | 'watch' | 'friend';
  /** A friend game (`mode: 'friend'`, friends/friend-controller.ts): the server's game, for this seat. */
  friend?: { session: SessionPort };
  /** Watch mode: each seat's deck and strength (`mode: 'watch'` only). */
  watch?: WatchSides;
  /** The human's side against the AI. */
  human: PlayerId;
  names: Record<PlayerId, string>;
  tier: AiTier;
  /** Auto-skip empty windows (default on; off is "Always ask me", flows G5). */
  autoSkip: boolean;
  /** "Always skip to my decisions" (board.md §5.3). */
  alwaysSkip: boolean;
  speed: Speed;
  /**
   * The card ids of the AI's own deck: the only card data its worker receives (review M3-09,
   * ARCHITECTURE §4.3: the AI never sees the human's decklist).
   */
  aiCardIds?: string[];
  /** Start with AI playback paused (K), e.g. to read the board first. */
  startPaused?: boolean;
  /** The AI seat's own main deck (it knows its own list; ARCHITECTURE §4.3). */
  aiDeck?: string[];
  /** Search budgets: `ms` in play (the default), `iterations` for tests that must repeat. */
  aiBudgets?: 'iterations' | 'ms';
  /**
   * Chosen artworks (card number → artwork id) from the saved decks in this game: cosmetic, read by
   * the board, hand and previews (M11). The human's deck wins where both decks name a card.
   */
  art?: Record<string, string>;
  /** Tests: an in-process stand-in for the worker. */
  aiPort?: (cards: Card[], game: GameInfo) => AiPort;
  /**
   * The guided tutorial's allowed-action filter (M7 WP0 seam, WP6 fills it). It only ever removes
   * engine-legal actions from `actions()` and refuses a disallowed `act()`; it cannot add one, so
   * the tutorial never invents a rule. `onBlocked` runs for each refused `act()`. Absent: nothing
   * changes.
   */
  tutorial?: TutorialFilter;
  /**
   * The human's own main deck (card ids). The coach's worker gets it, the player's own list, so a
   * hint can be searched from it (M7 WP4); it never reaches the AI seat's worker. Absent: the hint
   * uses the public archetype list for the player's Leader.
   */
  myDeck?: string[];
  /**
   * Tests: an in-process stand-in for the coach's worker (a second client). `game` is the player's
   * own list and the two Leaders (Warlord tier), present when the player's deck is known.
   */
  coachPort?: (cards: Card[], game?: GameInfo) => CoachPort;
  /**
   * Review (learning-ui §4.4): start from the first `actions.length` actions of a finished game's
   * record, with its hidden cards, instead of a new game. `readOnly` makes it a restored board to
   * look at (Study): nothing can be played and the AI never starts. `puzzle` marks it a lethal
   * puzzle ("Practice this", §4.5), judged when its turn ends.
   */
  restore?: {
    record: SessionRecord;
    readOnly?: boolean;
    /** The other seat was a friend's: it goes by `names`, and no AI is spoken of. */
    friend?: boolean;
    /**
     * `judge` (M8 WP6, additive) says how the puzzle is won: `win-this-turn` (the default: win on
     * `turn`), `survive-turn` (the game is not lost by the end of `turn`) or `no-counter-on-attack`
     * (the counter step that was cut from ends with no Counter played; `turn` is that attack's turn).
     */
    puzzle?: PuzzleConfig;
  };
}

/** The card a refused action was about, where the refusal is shown. */
function refusedAt(a: Action): string | null {
  switch (a.type) {
    case 'playCard':
    case 'activate':
    case 'counter':
      return a.card;
    case 'giveDon':
      return a.target;
    case 'attack':
      return a.attacker;
    case 'block':
      return a.blocker;
    case 'pick':
      return typeof a.choice === 'string' ? a.choice : null;
    default:
      return null;
  }
}

/** The tutorial's narrowing of the engine's own legal actions (see `GameConfig.tutorial`). */
export interface TutorialFilter {
  allow(action: Action, view: ProjectedView): boolean;
  onBlocked(action: Action): void;
  /**
   * WP6, additive. The player pressed something the step does not teach but that is no action
   * (a card that is not lit, End turn when it is not allowed): `handle` is the card, or null.
   */
  onStray?(handle: string | null): void;
  /**
   * What the last refusal said: what was wrong and what comes first. The board shows it at the
   * card that was pressed (owner, 2026-12-09). Absent or null: nothing is shown there.
   */
  refusal?(): string | null;
  /**
   * A board lesson: End turn is shown unavailable, with this reason, while the step does not
   * allow it, so the lit button is always the action to take (owner's review, 2026-12-09).
   */
  endTurnHeld?: string;
}

/** A commit gate's answer: carry on, or hold the action (the blunder warning shows, M7 WP5). */
export type CommitGate = (action: Action, intentId?: string) => 'go' | 'hold';

/** What the controller needs from the AI worker client (AiClient, or a test double). */
export interface AiPort {
  planTurn(view: SearchView, seed: number): { id: number; result: Promise<void> };
  decide(
    view: PlayerView | SearchView,
    tier: AiTier,
    seed: number,
  ): { id: number; result: Promise<AiDecision> };
  reveal(cards: Iterable<Card>): void;
  cancel(id: number): void;
  /** Forget the turn plan and battle memory (a rewind). */
  reset(): void;
  terminate(): void;
}

export interface Announcement {
  text: string;
  seq: number;
  /** Who spoke: the game, or the coach (the interruption contract reads it in the DOM). */
  source?: 'game' | 'coach';
}

/** Pacing at 1× (board.md §5.2, tokens.css). */
const T = {
  highlight: 120,
  move: 240,
  dwell: 400,
  dwellAttack: 600,
  damage: 360,
  considering: 600,
  autoStep: 400,
  thinkingAfter: 300,
  /** "Still thinking…" after this long (flows F21.6). */
  stillThinking: 3000,
  /** The AI's Refresh + Draw + DON!! segment; its turn plan starts with it (board.md §5.2). */
  turnStart: 700,
  /** The non-attack dwell once the AI's turn has run this long on the board (board.md §5.2). */
  dwellCompressed: 240,
  compressAfter: 6000,
  /** The AI's die follows yours while yours still rolls; and on its own, when it rolls first. */
  rollAfter: 420,
  rollAlone: 700,
  /** Who the other player lets go first is read before the hands are drawn. */
  verdict: 2400,
};

/**
 * The hold after a non-attack move on the AI's own turn (board.md §5.2 compression rule). Once the
 * turn has spent `boardMs` of board time (the human's decisions and the wait on the worker left
 * out) past 6 s, plays, DON!! groups and effect picks hold 240 ms instead of 400. Attacks and
 * battle results never compress. It is a function of what the player has already seen, never of
 * the AI's plan, whose length depends on its hidden hand (DECISIONS 2026-11-05). Not in Step mode
 * or below 1×.
 */
export function aiDwell(boardMs: number, speed: Speed): number {
  return speed !== 'step' && speed >= 1 && boardMs >= T.compressAfter ? T.dwellCompressed : T.dwell;
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

class Cancelled extends Error {}

/**
 * The AI worker's `init` payload (review M3-09): its own deck's cards and the public archetype
 * prior for its opponent's Leader (ARCHITECTURE §4.3), never the human's list.
 */
export function aiInitCards(
  cards: ReadonlyMap<string, Card>,
  aiDeck: readonly string[],
  opponentLeader?: string,
): Card[] {
  const ids = new Set([
    ...aiDeck,
    ...(opponentLeader ? [opponentLeader, ...priorCardIds(opponentLeader)] : []),
  ]);
  return [...cards.values()].filter((c) => ids.has(c.id));
}

/** What draws the opening dice (dice/Dice.tsx). */
export interface DiceDrawer {
  /** The die in the air is to be done with it: Skip. */
  hurry(): void;
}

const diceIn = (v: ProjectedView): number =>
  (v.rolls ?? []).reduce((n, r) => n + Object.keys(r).length, 0);

/** Card ids a view lets its player identify (all public to that player). */
function visibleCardIds(v: ProjectedView): Set<string> {
  const out = new Set<string>();
  for (const p of ['p1', 'p2'] as const)
    for (const z of Object.values(v.zones[p])) for (const c of z) if (c.card) out.add(c.card);
  for (const c of [...v.resolving, ...v.looking]) if (c.card) out.add(c.card);
  for (const id of Object.values(v.known)) out.add(id);
  return out;
}

export class GameController {
  readonly session: SessionPort;
  readonly cards: Map<string, Card>;
  readonly config: GameConfig;
  /** A restored board to look at: nothing can be played (review Study). */
  readonly readOnly: boolean;
  /** A lethal puzzle from a review flag: the turn it was cut from. */
  readonly puzzle: PuzzleConfig | null;
  /** Actions in the record when the puzzle was cut (the `no-counter-on-attack` judge reads after it). */
  private readonly puzzleFrom: number;
  /** The coach: its lethal detector and its panel state (learning-ui §2, §3). */
  readonly coach: Coach;
  /** The blunder warning before a commit (M7 WP5); inert unless the player switched it on. */
  readonly blunder: BlunderGuard;
  /** One AI worker per AI seat: the opponent's against a person, both seats' in watch mode. */
  private ais: Partial<Record<PlayerId, AiPort>> = {};
  private listeners = new Set<() => void>();
  version = 0;
  private gen = 0;
  private pumping = false;
  protected disposed = false;
  private aiRequest: number | null = null;
  /** The turn plan being computed, so a rewind can cancel it (review M5a-12). */
  private planRequest: number | null = null;
  private wake: (() => void) | null = null;

  // Pacing and AI state (board.md §5).
  speed: Speed;
  paused = false;
  /**
   * The human redrew their opening hand against the AI: the game holds on the new hand until they
   * press Play (`playNewHand`), so they see what they ended up with (owner, 2026-12-14).
   */
  newHand = false;
  skipping = false;
  thinking = false;
  /** The AI is taking its uniform "considering" beat before a defensive decision (flows G5). */
  considering: string | null = null;
  /** Waiting for "Next move" at Step pace. */
  stepWaiting = false;
  /** The opponent's acting card, in the screen's handles, with a word ("playing", "attacking"). */
  highlight: { handle: string; word: string } | null = null;
  activity = '';
  /** What happened while skipping (flows F21 step 4). */
  recap: string[] | null = null;
  private skippedLines: string[] = [];
  /** The log index of the last line in `skippedLines`. */
  private skippedFrom = -1;

  // Hotseat (flows F13b).
  private seat: PlayerId;
  curtainFor: PlayerId | null = null;
  handVeil: 'none' | 'hold' | 'click' = 'none';
  revealHeld = false;
  /** Touch: the reveal stays until "Hide my hand", a commit or a seat change (M3-32). */
  revealSticky = false;
  private gameOverAnnounced = false;
  private curtainSeen: Record<PlayerId, string> = { p1: '', p2: '' };

  // Feedback.
  toast: string | null = null;
  error: string | null = null;
  /** Which error it is: the same words again are another one, though the last was put away. */
  errorN = 0;
  polite: Announcement = { text: '', seq: 0 };
  assertive: Announcement = { text: '', seq: 0 };
  /** The card the screen's player is playing, while its play asks a question (M3-22). */
  pendingPlay: string | null = null;
  /** Bumps when focus should move to the decision panel (accessibility §3.2). */
  focusDecision = 0;
  private lastDecisionKey = '';

  constructor(cards: Map<string, Card>, start: Start, config: GameConfig) {
    this.cards = cards;
    this.config = config;
    this.speed = config.speed;
    const seats: Record<PlayerId, 'human' | 'ai'> =
      config.mode === 'hotseat'
        ? { p1: 'human', p2: 'human' }
        : config.mode === 'watch'
          ? { p1: 'ai', p2: 'ai' }
          : ({ [config.human]: 'human', [other(config.human)]: 'ai' } as Record<
              PlayerId,
              'human' | 'ai'
            >);
    this.session = config.friend
      ? config.friend.session
      : config.restore
        ? GameSession.fromRecord((id) => cards.get(id), config.restore.record)
        : new GameSession((id) => cards.get(id), start, seats);
    this.readOnly = config.restore?.readOnly === true;
    this.puzzle = config.restore?.puzzle ?? null;
    this.puzzleFrom = config.restore?.record.actions.length ?? 0;
    this.coach = new Coach({
      me: config.human,
      // Watch mode has no player to coach: the coach is off, as in hotseat.
      hotseat: config.mode !== 'ai',
      readOnly: this.readOnly,
      puzzle: this.puzzle !== null,
      cards,
      session: this.session,
      myDecision: () => this.myDecision(),
      announce: (t) => this.announce(t, 'coach'),
      notify: () => this.notifyRaw(),
      tutorial: !!config.tutorial,
      opponentName: () => config.names[config.human === 'p1' ? 'p2' : 'p1'] || 'the opponent',
      legalActions: () => this.actions(),
      stage: (a) => this.stage(a),
      profileChanged: () => this.blunder?.sync(),
      ownDeck: config.myDeck ?? [],
      makePort: (init, game) =>
        config.coachPort ? config.coachPort(init, game) : new AiClient(init, game),
    });
    this.blunder = new BlunderGuard({
      enabled: () => this.coach.profile.blunder && this.coach.hintSupported,
      muted: () => this.coach.profile.muted,
      mute: (k) => {
        if (!this.coach.profile.muted.includes(k))
          this.coach.setProfile({ muted: [...this.coach.profile.muted, k] });
      },
      decision: () => {
        if (!this.myDecision()) return null;
        const v = this.session.view(this.config.human);
        if (v.result || !v.decision) return null;
        return {
          key: `${this.session.actionCount}:${v.decision.kind}`,
          kind: v.decision.kind,
          ownTurn: v.turn.activePlayer === this.config.human,
        };
      },
      searchView: () => this.session.searchView(this.config.human),
      port: () => this.coach.scorePort(),
      legal: () => this.actions(),
      commit: (a, id) => void this.act(a, id, { skipGate: true }),
      setGate: (g) => {
        this.commitGate = g;
        if (!g) this.heldAction = null;
      },
      release: () => {
        this.heldAction = null;
        this.heldIntent = undefined;
        this.notifyRaw();
      },
      announce: (t) => this.announce(t, 'coach'),
      notify: () => this.notifyRaw(),
    });
    this.session.subscribe(() => {
      this.coach.sync();
      this.blunder.sync();
    });
    this.seat =
      config.mode === 'hotseat' && !this.opening()
        ? (this.session.decider() ?? 'p1')
        : config.human;
    if (config.mode === 'watch') {
      const w = config.watch;
      if (!w) throw new Error('Watch mode needs both seats’ decks.');
      for (const p of ['p1', 'p2'] as const) {
        const v = this.session.view(p);
        const leader = v.zones[p].leader[0]?.card ?? '';
        const opponentLeader = v.zones[other(p)].leader[0]?.card ?? '';
        const game: GameInfo = {
          tier: w.tiers[p],
          ownDeck: w.decks[p],
          leader,
          opponentLeader,
          budgets: config.aiBudgets ?? 'ms',
        };
        const init = aiInitCards(cards, w.cardIds[p], opponentLeader);
        this.ais[p] = config.aiPort ? config.aiPort(init, game) : new AiClient(init, game);
      }
    }
    if (config.mode === 'ai') {
      const aiSeat = other(config.human);
      const v = this.session.view(aiSeat);
      const leader = v.zones[aiSeat].leader[0]?.card ?? '';
      const opponentLeader = v.zones[config.human].leader[0]?.card ?? '';
      const game: GameInfo = {
        tier: config.tier,
        ownDeck: config.aiDeck ?? (config.aiCardIds ?? []).filter((id) => id !== leader),
        leader,
        opponentLeader,
        budgets: config.aiBudgets ?? 'ms',
      };
      const init = aiInitCards(cards, config.aiCardIds ?? [], opponentLeader);
      this.ais[aiSeat] = config.aiPort ? config.aiPort(init, game) : new AiClient(init, game);
    }
    // (While they roll, both look at the one screen: the curtain comes with the hands.)
    if (config.mode === 'hotseat' && !this.opening()) {
      this.curtainFor = this.seat;
      this.curtainSeen[this.seat] = this.turnKey();
    }
    if (config.alwaysSkip && config.mode !== 'watch') this.skipping = true;
    if (config.startPaused) this.paused = true;
    // Watch opens stopped at Step pace: nothing moves until Next move or Play (owner, 2026-12-14).
    if (config.mode === 'watch' && config.speed === 'step') this.stepWaiting = true;
    // Hands-on table: a new game's deal and Life cards are the first steps by hand.
    if (this.handsOnLive() && !config.restore && this.session.actionCount === 0) {
      const now = this.session.view(this.me);
      this.chores = choresFrom({
        events: this.session.startEventsFor(this.me),
        before: now,
        after: now,
        me: this.me,
        groups: activeGroups(),
        slotsBefore: [],
        setup: true,
        nextId: () => ++this.choreSeq,
      });
    }
    this.snapshot();
  }

  // -------------------------------------------------------------------------------------------
  // The hands-on table (chores.ts; owner, 2026-12-07)
  // -------------------------------------------------------------------------------------------

  /** The steps the human still does by hand, in order; empty when the mode is off. */
  private chores: Chore[] = [];
  private choreSeq = 0;
  private choreVersion = 0;
  /** The human's view and Character slots after the last action: the "before" of the next. */
  private prevView: ProjectedView | null = null;
  private prevSlots: number[] = [];
  private stageCache: { key: string; view: ProjectedView; slots: number[] } | null = null;

  /** Only a game against the AI, on its own board (no tutorial, review, puzzle or drill). */
  private handsOnLive(): boolean {
    return (
      this.config.mode === 'ai' &&
      !this.config.tutorial &&
      !this.readOnly &&
      this.puzzle === null &&
      activeGroups().size > 0
    );
  }

  private snapshot(): void {
    this.prevView = this.session.view(this.me);
    this.prevSlots = this.session.characterSlots(this.me);
  }

  /** The steps still to do (the first of them is the one shown). */
  pendingChores(): readonly Chore[] {
    return this.chores;
  }

  /** The steps that may be done now: the first pending one and the rest of its kind's run. */
  choreRun(): Chore[] {
    return currentRun(this.chores);
  }

  private choreStage(): { view: ProjectedView; slots: number[] } | null {
    if (this.chores.length === 0) return null;
    const key = `${this.session.version}|${this.choreVersion}`;
    if (this.stageCache?.key !== key) {
      const s = stageChores(
        this.session.view(this.me),
        this.me,
        this.chores,
        this.session.characterSlots(this.me),
      );
      this.stageCache = { key, ...s };
    }
    return this.stageCache;
  }

  /** The human's Character slots as drawn (while steps are pending, as they were before them). */
  characterSlots(p: PlayerId): number[] {
    if (p === this.me && this.revealed()) {
      const s = this.choreStage();
      if (s) return s.slots;
    }
    return this.session.characterSlots(p);
  }

  /**
   * Do one unit of a step (one DON!!, one card): the first pending step, or `id` when it is in the
   * current run. False when there is nothing to do or `id` is not doable yet. `all` does every unit
   * the step has left (a stack of DON!! moved in one gesture, slice 5).
   */
  doChore(id?: number, all = false): boolean {
    const run = currentRun(this.chores);
    const c = id === undefined ? run[0] : run.find((x) => x.id === id);
    if (!c) return false;
    c.done = all ? c.n : c.done + 1;
    if (c.done >= c.n) this.chores.splice(this.chores.indexOf(c), 1);
    this.choreVersion++;
    this.bump();
    if (this.chores.length === 0) void this.pump();
    return true;
  }

  /** Start the game from the new hand shown after a redraw. */
  playNewHand(): void {
    if (!this.newHand) return;
    this.newHand = false;
    this.bump();
    void this.pump();
  }

  /** Do every step left ("Do the rest", or the mode switched off). */
  doAllChores(): void {
    if (this.chores.length === 0) return;
    this.chores = [];
    this.choreVersion++;
    this.bump();
    void this.pump();
  }

  /** The setting changed: steps of groups now off are done at once. */
  handsOnChanged(): void {
    const groups = this.handsOnLive() ? activeGroups() : new Set();
    const keep = this.chores.filter((c) => groups.has(c.group));
    if (keep.length === this.chores.length) return;
    this.chores = keep;
    this.choreVersion++;
    this.bump();
    if (this.chores.length === 0) void this.pump();
  }

  // -------------------------------------------------------------------------------------------
  // Subscription
  // -------------------------------------------------------------------------------------------

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    const off = this.session.subscribe(fn);
    return () => {
      this.listeners.delete(fn);
      off();
    };
  };
  getVersion = () => this.version * 100000 + this.session.version;

  protected bump(): void {
    this.coach.sync();
    this.blunder.sync();
    this.checkPuzzle();
    this.notifyRaw();
  }

  private puzzleNoted = false;
  /** `don-ledger`: the DON!! left unused at the moment the puzzle's turn ended (taken once). */
  private endLedger: number | null = null;
  /**
   * The ledger is read from the player's own view the first time the puzzle's turn is over, which
   * is right after the End turn that ended it: the opponent has not acted yet, so nothing of theirs
   * can have moved the DON!!.
   */
  private sampleLedger(): void {
    if (this.puzzle?.judge !== 'don-ledger' || this.endLedger !== null) return;
    const v = this.session.view(this.me);
    if (v.result || (v.turn.number <= this.puzzle.turn && v.turn.activePlayer === this.me)) return;
    this.endLedger = donLedger(v, this.cards).unused;
  }

  /** A puzzle says how it went, once: politely, and with a toast (failed always; solved off a game-over panel). */
  private checkPuzzle(): void {
    this.sampleLedger();
    if (!this.puzzle || this.puzzleNoted) return;
    const s = this.puzzleState();
    if (s !== 'solved' && s !== 'failed') return;
    this.puzzleNoted = true;
    const words = PUZZLE_WORDS[this.puzzle.judge ?? 'win-this-turn'];
    if (s === 'failed')
      this.toast = `Not this time: ${words.failed} Use ⌂ to go back to the review and try again.`;
    else if (this.puzzle.judge && this.puzzle.judge !== 'win-this-turn')
      this.toast = `Solved: ${words.solved}`;
    this.announce(
      s === 'solved'
        ? `Solved: ${words.solved}`
        : `Not this time: ${words.failed} Use the home button to go back to the review.`,
    );
  }

  /** Re-render without re-reading the coach's position (the coach calls this itself). */
  private notifyRaw(): void {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.verdictTimer);
    this.politeQueue.clear();
    this.gen++;
    this.coach.dispose();
    this.blunder.dispose();
    for (const p of ['p1', 'p2'] as const) this.ais[p]?.terminate();
    this.wake?.();
  }

  // -------------------------------------------------------------------------------------------
  // Reading
  // -------------------------------------------------------------------------------------------

  get hotseat(): boolean {
    return this.config.mode === 'hotseat';
  }

  /** A friend game: the other player is a person on another device, and every move is the server's. */
  get friend(): boolean {
    return this.config.mode === 'friend';
  }
  // What only a friend game has (friends/friend-controller.ts).
  /** How many times the game went back: whatever was picked or staged before is void. */
  landing = 0;
  /** Why it ended, if not by its rules: nobody won. */
  get ended(): string | null {
    return null;
  }
  /** The choice being asked has picks in it from before a reload. */
  get picksKept(): boolean {
    return false;
  }

  /** Watch mode: the AI plays both seats and the screen only looks. */
  get watching(): boolean {
    return this.config.mode === 'watch';
  }

  /** Watch mode: the side the screen shows (its hand face up, the other in the watch panel). */
  watchFrom(p: PlayerId): void {
    if (!this.watching || this.seat === p) return;
    this.seat = p;
    this.logCache = null;
    this.notifyRaw();
  }

  /** The strength of the AI on a seat (in watch mode each seat has its own). */
  tierOf(p: PlayerId): AiTier {
    return this.config.watch?.tiers[p] ?? this.config.tier;
  }

  /** Watch mode: every AI decision so far, oldest first. */
  readonly decisions: WatchDecision[] = [];

  /** The player the screen belongs to right now. */
  get me(): PlayerId {
    return this.seat;
  }

  seatOf(p: PlayerId): 'human' | 'ai' {
    if (this.watching) return 'ai';
    return this.hotseat || p === this.config.human ? 'human' : 'ai';
  }

  /**
   * May the screen show the seat's private information now? Against the AI, always. In hotseat,
   * only with no curtain up and the hand not veiled (review M3-01..04): otherwise the other player
   * may be the one looking.
   */
  revealed(): boolean {
    return !this.hotseat || (this.curtainFor === null && !this.handHidden());
  }

  /** The view the screen renders: the seat's own, or only what both players may see. */
  view(): ProjectedView {
    if (this.verdict) return this.verdict.view;
    if (!this.revealed()) return this.session.publicView(this.me);
    // Hands-on table: the board as it was before the steps still to do (no decision, no action).
    const v = this.choreStage()?.view ?? this.session.view(this.me);
    return this.inAir() > 0 ? this.asSeen(v) : v;
  }

  // -------------------------------------------------------------------------------------------
  // The opening dice (engine `GameSetup.dice`; dice/; owner, 2026-12-27)
  // -------------------------------------------------------------------------------------------

  /**
   * What draws the dice, while it is on the screen. The game then waits for a die in the air: its
   * number, and all that follows from it, is not shown, said or logged before the die lies still.
   * Null: nobody draws them, and every number shows at once.
   */
  private drawer: DiceDrawer | null = null;
  /** How many of the rolls have been seen to lie still. */
  private still = 0;
  /**
   * The other player chose who goes first. That stays on the board (as it was: no hands yet) until
   * it has been read.
   */
  verdict: { by: PlayerId; first: PlayerId; view: ProjectedView } | null = null;
  private verdictTimer: ReturnType<typeof setTimeout> | undefined;

  drawDice(drawer: DiceDrawer | null): void {
    const waited = this.inAir() > 0;
    this.drawer = drawer;
    this.still = diceIn(this.session.view(this.me));
    this.bump();
    if (waited) void this.pump();
  }

  /** The players are rolling, or the winner is choosing. */
  opening(): boolean {
    const v = this.session.view('p1');
    return !!v.rolls && (v.decision?.kind === 'roll' || v.decision?.kind === 'chooseFirst');
  }

  /** Dice rolled and not yet seen to lie still. */
  inAir(): number {
    return this.drawer ? Math.max(0, diceIn(this.session.view(this.me)) - this.still) : 0;
  }

  /** The dice in the air are still in the air. */
  private asSeen(v: ProjectedView): ProjectedView {
    const rolls = v.rolls!.map((r) => ({ ...r })).slice(0, Math.ceil(this.still / 2));
    if (this.still % 2 && rolls.length) delete rolls[rolls.length - 1]!.p2;
    const player: PlayerId = this.still % 2 ? 'p2' : 'p1';
    return { ...v, rolls, actions: [], decision: { kind: 'roll', player, prompt: '' } };
  }

  /** The first `n` dice lie still, as the screen shows them. */
  dieStill(n: number): void {
    if (n <= this.still || this.disposed) return;
    const from = this.still;
    this.still = n;
    this.logCache = null;
    const said = this.logLines().filter((l) => l.index >= from && l.index < n);
    const words = said.map((l) => this.spoken(l));
    // (A friend may have chosen while the last die still rolled here.)
    if (this.inAir() === 0 && this.tellChoice(n)) words.push(this.choiceWords());
    this.say(words.join(' '));
    this.bump();
    void this.pump();
  }

  /** The human whose turn it is rolls. (A die that is flung says how to its drawer.) */
  roll(): boolean {
    const a = this.actions().find((x) => x.type === 'roll');
    return !!a && this.act(a);
  }

  /** Skip: the die lands now, or the choice has been read. */
  hurryDice(): void {
    if (this.verdict) this.endVerdict();
    else this.drawer?.hurry();
  }

  /** The other player's choice among the actions from `from` on stays on the board to be read. */
  private tellChoice(from: number): boolean {
    const e = this.session
      .eventsFrom(from, this.me)
      .find((x) => x.type === 'FirstPlayerChosen' && x.chooser !== this.me);
    if (!e || this.hotseat || this.watching) return false;
    const by = e.chooser as PlayerId;
    const v = this.session.view(this.me);
    // The board as it was: no hands yet.
    const zones = { ...v.zones };
    for (const p of ['p1', 'p2'] as const) {
      const { hand, deck } = zones[p];
      zones[p] = {
        ...zones[p],
        hand: [],
        deck: [...deck, ...hand.map((c) => ({ ...c, card: null }))],
      };
    }
    const decision = { kind: 'chooseFirst' as const, player: by, prompt: '' };
    this.verdict = {
      by,
      first: e.first as PlayerId,
      view: { ...v, zones, actions: [], decision },
    };
    clearTimeout(this.verdictTimer);
    const ms = T.verdict * Math.min(1.5, Math.max(0.6, this.scale()));
    this.verdictTimer = setTimeout(() => this.endVerdict(), ms);
    return true;
  }
  /** "Kaido goes second. You go first." */
  private choiceWords(): string {
    const { by, first } = this.verdict!;
    const [a, b] = first === by ? ['first', 'second'] : ['second', 'first'];
    return `${this.config.names[by]} goes ${a}. You go ${b}.`;
  }

  private endVerdict(): void {
    clearTimeout(this.verdictTimer);
    if (!this.verdict) return;
    this.verdict = null;
    this.bump();
    void this.pump();
  }

  /** Whose answer the screen takes: in hotseat both players roll and choose at the one screen. */
  private answerer(): PlayerId {
    return this.hotseat && this.opening() ? (this.session.decider() ?? this.me) : this.me;
  }

  /** The game waits: for a die in the air, or for the other player's choice to be read. */
  protected held(): boolean {
    return this.verdict !== null || this.inAir() > 0;
  }

  /**
   * The seat's legal actions, limited while veiled to those that name only cards both players can
   * see (Take the hit, a Blocker, the damage decision), so nothing hidden is lit or listed.
   */
  actions(): Action[] {
    if (this.chores.length > 0) return [];
    const all = this.legalActions();
    const t = this.config.tutorial;
    if (!t) return all;
    const view = this.view();
    return all.filter((a) => t.allow(a, view));
  }

  private legalActions(): Action[] {
    const priv = this.session.view(this.answerer());
    if (this.readOnly || this.held()) return [];
    if (this.revealed()) return priv.actions;
    // An effect decision under the veil offers nothing from the private answers: its panel is
    // VeiledProps only (review M3-39, M4a-01). The defence and damage panels keep the answers
    // that name public cards (Blockers, take the hit, add to hand).
    const k = priv.decision?.kind;
    if (k === 'optional' || k === 'choose' || k === 'order') return [];
    const pub = this.session.publicView(this.me);
    const visible = new Set<string>();
    for (const p of ['p1', 'p2'] as const)
      for (const z of Object.values(pub.zones[p]))
        for (const c of z) if (c.card !== null) visible.add(c.handle);
    const named = (a: Action) =>
      ['card', 'target', 'attacker', 'blocker'].every((f) => {
        const v = (a as Record<string, unknown>)[f];
        return typeof v !== 'string' || visible.has(v);
      }) &&
      (a.type !== 'pick' || typeof a.choice !== 'string' || visible.has(a.choice));
    // Whether a Life card's [Trigger] can be activated depends on the hidden card.
    return priv.actions.filter((a) => named(a) && !(a.type === 'trigger' && a.activate));
  }

  /** The Life card of a pending damage decision, for its owner while revealed. */
  pendingLifeCard(): string | null {
    return this.revealed() ? this.session.pendingLifeCard(this.me) : null;
  }

  /**
   * Everything the veiled panel may use (review M3-39): the public view, the seat's name and
   * three callbacks. Nothing in it is computed from the seat's private legal answers.
   */
  veiledProps(): VeiledProps {
    return {
      view: this.session.publicView(this.me),
      seatName: this.config.names[this.me],
      usesHand: this.publicEffectReadsHand(),
      onShow: () => this.revealNow(),
      onUse: () => this.veiledUse(),
      onSkip: () => this.veiledSkip(),
    };
  }

  /**
   * Does Use show the hand first (review M3-41, M4a-16)? Decided from the decision's own source
   * (card and ability), the same input and the same rule `veiledUse` applies, so the hint can
   * never describe another effect. A source is a card on the table or an Event just played, and
   * its script is public card text, so the answer is the same for any hidden cards. A decision
   * with no source reads as "uses the hand", as `veiledUse` treats it.
   */
  private publicEffectReadsHand(): boolean | null {
    const d = this.session.view(this.me).decision;
    if (d?.kind !== 'optional') return null;
    return readsHiddenZone(d.source);
  }

  /**
   * "Use" pressed under the veil. If the ability's public shape reads a hidden zone (a cost from
   * the hand, say), whether it can be paid is private: show the hand first, and the full decision
   * says. Otherwise its legality rests on public facts, so it is applied, or, if it is not legal,
   * the hand is shown and the full decision explains why.
   */
  veiledUse(): void {
    const v = this.session.view(this.me);
    if (v.decision?.kind !== 'optional' || readsHiddenZone(v.decision.source)) {
      this.revealNow();
      return;
    }
    const yes = v.actions.find((a) => a.type === 'optional' && a.accept);
    if (yes) this.act(yes);
    else this.revealNow();
  }

  /** "Skip" pressed under the veil: declining is always allowed. */
  veiledSkip(): void {
    const v = this.session.view(this.me);
    const no = v.actions.find((a) => a.type === 'optional' && !a.accept);
    if (no) this.act(no);
    else this.revealNow();
  }

  /** Show the screen seat's hand: the click veil lifts; a held veil becomes a sticky reveal. */
  revealNow(): void {
    if (this.handVeil === 'click') this.showHand();
    else this.setReveal(true, true);
  }

  /** Rewind needs the seat unveiled in hotseat (review M3-04, M3-24). */
  canRewind(): boolean {
    // The tutorial steps back by whole steps only (flows G2); the runner does that, not the log.
    if (this.config.tutorial) return false;
    // Watch mode: both AIs would have to forget their plans; a new game from the seed is the way.
    if (this.watching) return false;
    return this.revealed();
  }

  names(): Names {
    // Watch mode names both sides, as hotseat does: neither of them is "you".
    return {
      me: this.me,
      player: this.config.names,
      hotseat: this.hotseat || this.watching,
      friend: this.friend || !!this.config.restore?.friend,
    };
  }

  /** True when the screen's player owes the current decision and may act on it now. */
  myDecision(): boolean {
    const d = this.session.decider();
    return (
      !this.readOnly &&
      d === this.answerer() &&
      this.seatOf(d) === 'human' &&
      !this.held() &&
      this.curtainFor === null &&
      this.settled
    );
  }

  /**
   * How a restored lethal puzzle stands (learning-ui §4.5): solved when the player wins on the
   * turn it was cut from, failed once that turn ends without a win, else open.
   */
  puzzleState(): 'open' | 'solved' | 'failed' | null {
    if (!this.puzzle) return null;
    const v = this.session.view(this.me);
    const judge = this.puzzle.judge ?? 'win-this-turn';
    const won = v.result && 'winner' in v.result && v.result.winner === this.me;
    if (judge === 'don-ledger') {
      // Solved when the turn ends with no more DON!! unused than the best line leaves; a win on the
      // way is solved. The ledger is the player's own (`donLedger` reads only their view).
      if (v.result) return won ? 'solved' : 'failed';
      this.sampleLedger();
      if (this.endLedger === null) return 'open';
      return this.endLedger <= (this.puzzle.expect?.unusedMin ?? 0) ? 'solved' : 'failed';
    }
    if (judge === 'target-best') {
      // The first attack of the puzzle's turn is the answer; ending the turn without one is not.
      for (const a of this.session.actionsSince(this.puzzleFrom)) {
        if (a.player === this.me && a.type === 'attack')
          return a.target === this.puzzle.expect?.target ? 'solved' : 'failed';
      }
      if (v.result) return 'failed';
      return v.turn.number > this.puzzle.turn || v.turn.activePlayer !== this.me
        ? 'failed'
        : 'open';
    }
    if (judge === 'no-counter-on-attack') {
      // The counter step the puzzle was cut at: any Counter played is the mistake; ending the step
      // without one is the answer.
      for (const a of this.session.actionsSince(this.puzzleFrom)) {
        if (a.player !== this.me) continue;
        if (a.type === 'counter' || (a.type === 'activate' && a.ability === 'counter'))
          return 'failed';
        if (a.type === 'endCounter') return 'solved';
      }
      return v.result ? 'failed' : 'open';
    }
    if (judge === 'survive-turn') {
      // Survived: not lost by the time the turn ends (a win on the way counts); lost: a result
      // that is not this player's win.
      if (v.result) return won ? 'solved' : 'failed';
      return v.turn.number > this.puzzle.turn ? 'solved' : 'open';
    }
    // Solved only by a win on the puzzle's own turn: a win after its turn has passed is not it
    // (review L-06).
    if (v.result) return won && v.turn.number === this.puzzle.turn ? 'solved' : 'failed';
    return v.turn.number > this.puzzle.turn || v.turn.activePlayer !== this.me ? 'failed' : 'open';
  }

  /** The log as lines, from the screen player's projected events (board.md §3.11). */
  private logCache: { key: string; lines: LogLine[] } | null = null;
  logLines(): LogLine[] {
    const key = `${this.session.version}|${this.me}|${this.hotseat}|${this.watching}|${this.inAir()}`;
    if (this.logCache?.key === key) return this.logCache.lines;
    const lines = this.buildLog();
    this.logCache = { key, lines };
    return lines;
  }

  private buildLog(): LogLine[] {
    // Hotseat: both players see the screen, so the log only ever shows what both may see.
    const { moves, events, start } = this.hotseat
      ? this.session.publicLog(this.me)
      : this.session.log(this.me);
    const ctx = { cards: this.cards, names: this.names(), life: this.session.initialLife() };
    const out: LogLine[] = [];
    out.push(...describeMove(start, 'p1', ctx, 0, false).filter((l) => l.kind === 'turn'));
    for (const m of moves) {
      // (A game opens with its rolls, one action each.)
      if (this.inAir() > 0 && m.start >= this.still) break;
      const ev = events.slice(m.start, m.end).flat();
      out.push(...describeMove(ev, m.player, ctx, m.start, m.auto));
    }
    return out;
  }

  private scale(): number {
    if (this.skipping) return 0;
    return this.speed === 'step' ? 1 : 1 / this.speed;
  }

  private turnKey(): string {
    const t = this.session.view('p1').turn;
    return t.phase === 'setup' ? 'setup' : `t${t.number}`;
  }

  // -------------------------------------------------------------------------------------------
  // Waiting (cancellable by a rewind, a new game or Skip)
  // -------------------------------------------------------------------------------------------

  private async wait(ms: number, opts: { attackOnHuman?: boolean; dwell?: boolean } = {}) {
    const g = this.gen;
    let t = ms * this.scale();
    if (opts.dwell && reducedMotion()) t *= 2;
    if (opts.attackOnHuman && this.speed === 4 && !this.skipping) t = Math.max(t, 240);
    if (t > 0) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(done, t);
        function done() {
          clearTimeout(timer);
          resolve();
        }
        this.wake = done;
      });
      this.wake = null;
    }
    if (g !== this.gen || this.disposed) throw new Cancelled();
  }

  private async gate(): Promise<void> {
    // Pause (K) and Step pace hold the AI between moves; Skip releases them. Step holds it on its own
    // turn only: on the player's turn there is no Next move to press, and it only answers.
    const steps = this.seatOf(this.session.view(this.me).turn.activePlayer) === 'ai';
    while ((this.paused || (steps && this.stepWaiting)) && !this.skipping) {
      const g = this.gen;
      await new Promise<void>((resolve) => (this.wake = resolve));
      this.wake = null;
      if (g !== this.gen || this.disposed) throw new Cancelled();
    }
  }

  // -------------------------------------------------------------------------------------------
  // The loop
  // -------------------------------------------------------------------------------------------

  start(): void {
    void this.pump();
  }

  /**
   * True once the loop has stopped at a decision the human really owes. While it is still
   * applying auto-skips (with their short holds), a window it is about to skip is not offered as
   * a decision, so it never flashes up as one (review M3-12; a CI race).
   */
  protected settled = false;

  protected async pump(): Promise<void> {
    if (this.pumping || this.disposed) return;
    this.pumping = true;
    this.settled = false;
    const g = this.gen;
    try {
      for (let guard = 0; guard < 10000; guard++) {
        if (g !== this.gen || this.disposed) return;
        const d = this.session.decider();
        if (!d) {
          this.chores = [];
          this.finish();
          return;
        }
        // The new hand after a redraw: nothing moves on until Play.
        if (this.newHand) {
          this.stopSkipping('decision');
          this.settled = true;
          this.bump();
          return;
        }
        // A die in the air, or a choice to be read: `dieStill` or `endVerdict` starts the loop again.
        // The AI's die may follow yours at once: neither number changes the other.
        const kind = this.session.view(d).decision?.kind;
        if (this.held() && !(kind === 'roll' && this.seatOf(d) === 'ai' && d === 'p2')) {
          this.bump();
          return;
        }
        // Hands-on table: nothing moves on (no decision for the human, no move by the AI) until
        // the human has done the steps by hand; `doChore` starts the loop again.
        if (this.chores.length > 0) {
          this.stopSkipping('decision');
          this.settled = true;
          this.bump();
          return;
        }
        if (this.seatOf(d) === 'ai' && kind === 'roll') {
          // No worker: there is nothing to decide.
          await this.gate();
          await this.wait(this.inAir() > 0 ? T.rollAfter : T.rollAlone);
          const before = this.session.actionCount;
          this.session.apply(d, { type: 'roll', player: d });
          this.afterApply(before, d, false);
          continue;
        }
        if (this.seatOf(d) === 'ai') {
          // "Always skip to my decisions" presses Skip for every AI turn (board.md §5.3).
          if (
            this.config.alwaysSkip &&
            !this.skipping &&
            this.session.view(d).decision?.kind === 'main'
          ) {
            this.skipping = true;
            this.skippedLines = [];
          }
          await this.aiStep(d);
          continue;
        }
        // The damage decision is never auto-skipped for a human: it shows which Life card they
        // gained (flows F6.8, review M3-12).
        if (this.config.autoSkip && this.session.view(d).decision?.kind !== 'trigger') {
          const before = this.session.actionCount;
          const a = this.session.autoSkip(this.hotseat);
          if (a) {
            this.afterApply(before, d, true);
            const v = this.session.view(d);
            // Each skipped battle window holds briefly so the stepper can be followed (flows F7).
            if (this.seatOf(other(d)) === 'ai' || v.turn.battleStep) await this.wait(T.autoStep);
            if (this.battleEndedSince(before))
              await this.wait(T.damage + T.dwellAttack, { dwell: true });
            continue;
          }
        }
        // The human owes a real decision: Skip stops here (UX-R3). During the AI's turn, the
        // time the human takes is not the AI's (flows F21).
        if (
          this.aiTurn &&
          this.aiTurn.humanSince === null &&
          this.session.view(d).turn.activePlayer !== d
        )
          this.aiTurn.humanSince = performance.now();
        this.stopSkipping('decision');
        this.updateSeat(d);
        this.announceDecision(d);
        this.settled = true;
        this.bump();
        return;
      }
    } catch (e) {
      if (!(e instanceof Cancelled)) {
        this.error = e instanceof Error ? e.message : String(e);
        this.errorN++;
        this.bump();
      }
    } finally {
      if (g === this.gen) this.pumping = false;
    }
  }

  private battleEndedSince(index: number): boolean {
    return this.session.eventTypesFrom(index).includes('BattleEnded');
  }

  // -------------------------------------------------------------------------------------------
  // The AI (ARCHITECTURE §4.1, §5; flows F10, F21)
  // -------------------------------------------------------------------------------------------

  /** Explanations of the AI's moves, by the action index where each move began (flows F10). */
  private readonly aiWhy = new Map<number, Explanation>();
  /** The AI's last move: its intent and span, so an effect's follow-up picks join it. */
  private lastAi: { intentId: string; start: number; end: number; donTarget?: string } | null =
    null;
  /** A decision requested ahead, while the previous move animated (ARCHITECTURE §4.1). */
  private prefetched: {
    at: number;
    seat: PlayerId;
    id: number;
    result: Promise<AiDecision>;
  } | null = null;
  /** Measured AI turns (flows F21): wall-clock ms, the human's own decisions excluded. */
  readonly aiTurns: {
    turn: number;
    ms: number;
    speed: Speed;
    skipped: boolean;
    moves: number;
    thinkMs: number;
    /**
     * `thinkMs` apportioned over where the awaited requests spent their time (M10 WP3): the message
     * there and back, the wait behind earlier work, the session build and the search. They add up
     * to `thinkMs` (to rounding); all 0 when the worker is a test double that reports no parts.
     */
    transferMs: number;
    queueMs: number;
    setupMs: number;
    searchMs: number;
  }[] = [];
  private aiTurn: {
    turn: number;
    start: number;
    humanMs: number;
    humanSince: number | null;
    skipped: boolean;
    /** Moves shown, and time the board waited on the worker. */
    moves: number;
    thinkMs: number;
    split: AiParts;
  } | null = null;

  /** The stored explanation of the AI move that starts at this log index, if it had a choice. */
  whyAt(index: number): Explanation | null {
    return index < this.session.actionCount ? (this.aiWhy.get(index) ?? null) : null;
  }

  /** The log index of the AI's most recent move that has an explanation (W, flows F10). */
  lastWhy(): number | null {
    let best: number | null = null;
    for (const k of this.aiWhy.keys())
      if (k < this.session.actionCount && (best === null || k > best)) best = k;
    return best;
  }

  /** The AI seat's own view: a search view for the searching tiers. It is all the worker gets. */
  private aiView(d: PlayerId): PlayerView | SearchView {
    const v = this.tierOf(d) === 'rookie' ? this.session.view(d) : this.session.searchView(d);
    // Public card data for every card the AI can now identify (its view shows them anyway).
    const cards: Card[] = [];
    for (const id of visibleCardIds(v as ProjectedView)) {
      const c = this.cards.get(id);
      if (c) cards.push(c);
    }
    this.portOf(d).reveal(cards);
    return v;
  }

  /** The worker of an AI seat. */
  private portOf(d: PlayerId): AiPort {
    const port = this.ais[d];
    if (!port) throw new Error(`No AI plays ${d}.`);
    return port;
  }

  private seedAt(at: number): number {
    return (this.session.seed * 2654435761 + at * 40503) >>> 0;
  }

  private requestDecision(d: PlayerId): { id: number; result: Promise<AiDecision> } {
    const at = this.session.actionCount;
    const p = this.prefetched;
    this.prefetched = null;
    if (p && p.at === at && p.seat === d) return p;
    if (p) this.ais[p.seat]?.cancel(p.id);
    return this.portOf(d).decide(this.aiView(d), this.tierOf(d), this.seedAt(at));
  }

  /** Ask for the AI's next decision now, so it searches while the last move animates. */
  private prefetch(d: PlayerId): void {
    if (this.prefetched || this.session.decider() !== d) return;
    if (this.session.view(d).result) return;
    const at = this.session.actionCount;
    const r = this.requestDecision(d);
    r.result.catch(() => undefined);
    this.prefetched = { at, seat: d, id: r.id, result: r.result };
  }

  private async aiStep(d: PlayerId): Promise<void> {
    const view = this.session.view(d);
    const kind = view.decision?.kind ?? 'main';
    const options = view.actions.filter((a) => a.type !== 'concede');
    const ownTurn = view.turn.activePlayer === d;
    // The uniform considering beat covers every AI decision on the player's turn: Block, Counter,
    // Trigger and optional effects alike (flows G5, F21.2; board.md §5.2).
    const beat = kind !== 'main' && !ownTurn;
    const now = () => performance.now();
    // A new AI turn: plan it while its Refresh, Draw and DON!! play (board.md §5.2).
    if (kind === 'main' && ownTurn && this.aiTurn?.turn !== view.turn.number) {
      this.aiTurn = {
        turn: view.turn.number,
        start: now(),
        humanMs: 0,
        humanSince: null,
        skipped: this.skipping,
        moves: 0,
        thinkMs: 0,
        split: { transferMs: 0, queueMs: 0, setupMs: 0, searchMs: 0 },
      };
      if (this.tierOf(d) !== 'rookie') {
        const plan = this.portOf(d).planTurn(
          this.aiView(d) as SearchView,
          this.seedAt(this.session.actionCount),
        );
        this.planRequest = plan.id;
        plan.result
          .catch(() => undefined)
          .finally(() => {
            if (this.planRequest === plan.id) this.planRequest = null;
          });
        this.prefetch(d);
      }
      await this.gate();
      await this.wait(T.turnStart);
    }
    if (this.aiTurn && this.aiTurn.humanSince !== null) {
      this.aiTurn.humanMs += now() - this.aiTurn.humanSince;
      this.aiTurn.humanSince = null;
    }
    await this.gate();
    // Every AI decision goes to the worker, whether or not it has a choice: "Why?" then exists
    // for every AI move and reads the same either way (review M5a-01). The request starts before
    // the considering beat, so the search runs during it, and it is tracked from the start.
    const pending = this.requestDecision(d);
    this.aiRequest = pending.id;
    if (beat && !this.skipping) {
      // The uniform considering beat (flows G5): the same time whether or not it had options.
      this.considering = kind;
      this.bump();
      await this.wait(T.considering);
      this.considering = null;
    }
    let action: Action;
    let explanation: Explanation | null = null;
    let decidedMs = 0;
    let decidedStats: AiDecision['stats'];
    {
      // "Thinking" only on the AI's own turn: on the player's turn its presence would depend on
      // whether the AI had a choice (review M5a-01); the considering beat covers the search.
      const timers = ownTurn
        ? [
            setTimeout(() => {
              this.thinking = true;
              this.activity = `${this.config.names[d]} is thinking…`;
              this.bump();
            }, T.thinkingAfter),
            setTimeout(() => {
              this.activity = `${this.config.names[d]} is still thinking…`;
              this.bump();
            }, T.stillThinking),
          ]
        : [];
      const t0 = now();
      try {
        const r = await pending.result;
        if (this.aiTurn && ownTurn) this.thought(now() - t0, r.parts);
        action = r.action;
        explanation = r.explanation;
        decidedMs = r.ms;
        decidedStats = r.stats;
      } catch (e) {
        if (e instanceof Error && e.message === 'cancelled') throw new Cancelled();
        // A failed request still owes a move: the only one if it is forced, else the rookie
        // policy on the seat's own view, so the game never stalls on a worker error (M4b-04).
        if (options.length === 1) action = options[0]!;
        else {
          console.error('[ai] the worker failed; playing the rookie policy for this move:', e);
          const fb = rookie(this.session.view(d), {
            seed: this.seedAt(this.session.actionCount),
            counterOf: () => null,
          });
          action = fb.action;
          explanation = fb.explanation;
        }
      } finally {
        for (const t of timers) clearTimeout(t);
        this.aiRequest = null;
        this.thinking = false;
      }
    }
    if (this.disposed) throw new Cancelled();
    // Highlight the acting card (board.md §5.1) where the screen can see it.
    const src =
      action.type === 'attack'
        ? action.attacker
        : action.type === 'giveDon'
          ? action.target
          : action.type === 'block' && action.blocker
            ? action.blocker
            : null;
    // DON!! given to the same card in a row is one move (board.md §5.2 "give DON!! group").
    const donRun =
      action.type === 'giveDon' &&
      this.lastAi?.end === this.session.actionCount &&
      this.lastAi.donTarget === action.target;
    if (src && !this.skipping && !donRun) {
      const h = this.session.translate(d, src, this.me);
      if (h) {
        this.highlight = {
          handle: h,
          word:
            action.type === 'attack'
              ? 'attacking'
              : action.type === 'block'
                ? 'blocking'
                : 'getting DON!!',
        };
        this.bump();
        await this.wait(T.highlight);
      }
    }
    const before = this.session.actionCount;
    // An effect's follow-up picks belong to the move that started the effect (ARCH §2.3).
    const follow =
      ((kind === 'choose' || kind === 'order') && this.lastAi?.end === before) || donRun;
    const intentId = follow ? this.lastAi!.intentId : (action.intentId ?? newIntentId());
    const r = this.session.apply(d, action, intentId);
    this.highlight = null;
    if (!r.ok) throw new Error(r.error ?? 'The AI chose an action the engine refused.');
    const moveStart = follow ? this.lastAi!.start : before;
    this.lastAi = {
      intentId,
      start: moveStart,
      end: this.session.actionCount,
      ...(action.type === 'giveDon' ? { donTarget: action.target } : {}),
    };
    if (this.aiTurn && ownTurn && !follow) this.aiTurn.moves++;
    if (this.watching)
      this.decisions.push({
        index: before,
        move: moveStart,
        seat: d,
        kind,
        action,
        explanation,
        options: options.length,
        ms: Math.round(decidedMs),
        ...(decidedStats ? { stats: decidedStats } : {}),
        turn: view.turn.number,
      });
    // "Why?" for every AI move, from its first decision (flows F10; review M5a-01).
    if (explanation && !this.aiWhy.has(moveStart)) this.aiWhy.set(moveStart, explanation);
    // A follow-up joins its move's log line: announce that line again with what it added, so
    // the screen reader hears the pick or the DON!! count (review M5a-03).
    this.afterApply(before, d, false, moveStart);
    // The next decision is the AI's too: start its search now, during this move's animation.
    this.prefetch(d);
    const attackOnHuman = action.type === 'attack';
    if (kind === 'main') {
      if (action.type === 'attack') await this.wait(T.move, { attackOnHuman });
      else if (action.type === 'giveDon') {
        // A DON!! group shows as one move: each DON!! travels in, and the group's dwell comes at
        // its end, unless that card's attack follows at once (board.md §5.2; review M5a-12).
        await this.wait(donRun ? T.highlight : T.move);
        const next = await this.peekNext();
        const continues =
          next !== null &&
          ((next.type === 'giveDon' && next.target === action.target) ||
            (next.type === 'attack' && next.attacker === action.target));
        if (!continues) await this.wait(this.ownDwell(), { dwell: true });
      } else if (action.type !== 'endTurn') {
        await this.wait(T.move);
        await this.wait(this.ownDwell(), { dwell: true });
      } else await this.wait(300);
    } else if (ownTurn && (action.type === 'pick' || (action.type === 'optional' && action.accept)))
      // Its own effect's choice changed the board (a K.O., a −2000): hold it (review M5a-12).
      await this.wait(this.ownDwell(), { dwell: true });
    if (this.battleEndedSince(before)) await this.wait(T.damage + T.dwellAttack, { dwell: true });
    if (action.type === 'endTurn' && this.aiTurn && this.aiTurn.turn === view.turn.number) {
      const t = this.aiTurn;
      this.aiTurns.push({
        turn: t.turn,
        ms: Math.round(now() - t.start - t.humanMs),
        speed: this.speed,
        skipped: t.skipped || this.skipping,
        moves: t.moves,
        thinkMs: Math.round(t.thinkMs),
        transferMs: Math.round(t.split.transferMs),
        queueMs: Math.round(t.split.queueMs),
        setupMs: Math.round(t.split.setupMs),
        searchMs: Math.round(t.split.searchMs),
      });
    }
    if (this.speed === 'step' && !this.skipping && kind === 'main') {
      this.stepWaiting = true;
      this.bump();
    }
  }

  /** The non-attack dwell for the AI's own turn now: compressed late in a long turn. */
  private ownDwell(): number {
    const t = this.aiTurn;
    if (!t) return T.dwell;
    return aiDwell(performance.now() - t.start - t.humanMs - t.thinkMs, this.speed);
  }

  /**
   * Time the board spent waiting on the worker: it is thinking time, not board time (`ms - thinkMs`
   * is what the pacing holds), and the dwell compression reads it the same way. Apportioned over
   * the request's parts when the worker reported them (M10 WP3).
   */
  private thought(ms: number, parts?: AiParts): void {
    const t = this.aiTurn;
    if (!t) return;
    t.thinkMs += ms;
    const whole = parts ? parts.transferMs + parts.queueMs + parts.setupMs + parts.searchMs : 0;
    if (!parts || whole <= 0) return;
    for (const k of ['transferMs', 'queueMs', 'setupMs', 'searchMs'] as const)
      t.split[k] += (ms * parts[k]) / whole;
  }

  /**
   * The AI's next action if it is already requested (the prefetch), else null. The wait for it is
   * the worker's thinking time and is booked as such (review M5a-20): it used to fall into board
   * time, so a slow search made the next dwell compress and the turn look longer than it played.
   */
  private async peekNext(): Promise<Action | null> {
    const p = this.prefetched;
    if (!p) return null;
    const t0 = performance.now();
    try {
      const r = await p.result;
      if (this.aiTurn) this.thought(performance.now() - t0, r.parts);
      return r.action;
    } catch {
      if (this.aiTurn) this.thought(performance.now() - t0);
      return null;
    }
  }

  /** Log, announce and record what the last action(s) did (accessibility §9.3). */
  protected afterApply(before: number, actor: PlayerId, auto: boolean, from = before): void {
    if (this.handsOnLive() && this.prevView) {
      const steps = choresFrom({
        events: this.session.eventsFrom(before, this.me),
        before: this.prevView,
        after: this.session.view(this.me),
        me: this.me,
        groups: activeGroups(),
        slotsBefore: this.prevSlots,
        nextId: () => ++this.choreSeq,
      });
      if (steps.length) {
        this.chores.push(...steps);
        this.choreVersion++;
      }
    }
    const was = this.prevView;
    this.snapshot();
    // A roll is told when its die lies still (`dieStill`).
    if (this.inAir() > 0) return this.bump();
    // `from` < `before` when the action joined an earlier move: its merged line is spoken again,
    // whole, so nothing it added goes unheard (review M5a-03).
    const lines = this.linesSince(from);
    // Each line is credited to its own actor, in words (review M3-10).
    const spoken = lines.map((l) => this.spoken(l));
    let text = spoken.join(' ');
    if (was?.rolls && this.tellChoice(before)) text = this.choiceWords();
    if (this.skipping && this.seatOf(actor) === 'ai') {
      const moves = lines.filter((l) => l.kind === 'move');
      // A merged line replaces its earlier, shorter form in the recap.
      if (from < before && moves[0] && this.skippedFrom === moves[0].index) this.skippedLines.pop();
      this.skippedLines.push(...moves.map((l) => this.spoken(l)));
      if (moves.length) this.skippedFrom = moves[moves.length - 1]!.index;
    }
    // An AI turn ends with one sentence for the whole turn (accessibility §9.3, "AI turns" 3).
    const summary = this.seatOf(actor) === 'ai' && !this.hotseat ? this.turnEnd(lines, actor) : '';
    if (text && !this.skipping) {
      this.say(summary ? `${summary} ${text}` : text);
      if (this.seatOf(actor) === 'ai' && !auto)
        this.activity = lines.filter((l) => l.kind === 'move').at(-1)?.text ?? this.activity;
    }
    this.bump();
  }

  /** The summary of the AI turn that `lines` ends, or '' when they do not end one. */
  private turnEnd(lines: LogLine[], ai: PlayerId): string {
    const ending = lines.find((l) => l.kind === 'move' && /^End of turn/.test(l.text));
    if (!ending) return '';
    const upTo = this.logLines().filter((l) => l.index <= ending.index);
    let start = upTo.length - 1;
    while (start > 0 && !(upTo[start]!.kind === 'turn' && upTo[start]!.actor === ai)) start--;
    const turn = Number(/Turn (\d+)/.exec(upTo[start]?.text ?? '')?.[1] ?? 0);
    const mine = this.session.view(this.me).zones[this.me].leader[0]?.card;
    const same = mine && this.cards.get(mine)?.name === this.config.names[ai];
    return turnSummary(upTo.slice(start), turn, same ? 'Opponent’s' : `${this.config.names[ai]}’s`);
  }

  /** A log line as a sentence: "Your turn 5.", "Kaido: Played Queen.", "You: Counter: Sai +1000." */
  spoken(l: LogLine): string {
    // Both Leaders may share a name (a mirror): the opponent is then "Opponent", never a name
    // that could be yours (M3 pass F6a).
    const mine = this.session.view(this.me).zones[this.me].leader[0]?.card;
    const myLeader = mine ? this.cards.get(mine)?.name : undefined;
    const label = (p: PlayerId) => {
      if (this.hotseat || this.watching) return this.config.names[p];
      if (p === this.me) return 'You';
      return this.config.names[p] === myLeader ? 'Opponent' : this.config.names[p];
    };
    if (l.kind === 'turn') {
      const n = /Turn (\d+)/.exec(l.text)?.[1] ?? '';
      if (!l.actor) return `Turn ${n}.`;
      return this.hotseat || this.watching || l.actor !== this.me
        ? `${label(l.actor)}’s turn ${n}.`
        : `Your turn ${n}.`;
    }
    // Spoken in the past tense with the cost: "Played Black Maria, rested 3 DON!!" (F8).
    const text = l.text
      .replace(/^Play (.+?) · (\d+) DON!!/, 'Played $1, rested $2 DON!!')
      .replace(/^Play /, 'Played ')
      .replace(/ · Play (.+?) · (\d+) DON!!/g, ' · Played $1, rested $2 DON!!');
    return `${l.actor ? `${label(l.actor)}: ` : ''}${text.replace(/\.+$/, '')}.`;
  }

  private linesSince(index: number): LogLine[] {
    return this.logLines().filter((l) => l.index >= index && (l.kind === 'move' || l.index > 0));
  }

  /** Polite lines are spaced out so a later write never replaces an earlier one (L-SR20). */
  private readonly politeQueue = new PoliteQueue((text, source) => {
    if (this.disposed) return;
    this.polite = { text, seq: this.polite.seq + 1, source };
    this.bump();
  });

  protected say(text: string, source: 'game' | 'coach' = 'game'): void {
    this.onAnnounce?.({ text, kind: 'polite', source });
    this.politeQueue.push(text, source);
  }

  /** A polite line from the coach's UI (always tagged `coach`: the interruption contract). */
  coachAnnounce(text: string): void {
    this.announce(text, 'coach');
  }

  /** A polite announcement from the UI (whyNot reasons, the status summary, speed changes). */
  announce(text: string, source: 'game' | 'coach' = 'game'): void {
    this.say(text, source);
    this.bump();
  }

  /**
   * Every announcement the controller makes, tagged with where it came from (the interruption
   * contract test reads it: with every coach setting at its default the coach announces nothing).
   */
  onAnnounce?: (a: {
    text: string;
    kind: 'polite' | 'assertive';
    source: 'game' | 'coach';
  }) => void;

  /**
   * Speak the last rewind again. A rewind chosen from the list closes a dialog and moves focus in
   * the same moment, and NVDA's focus speech cut the first announcement (M3 re-run F21).
   */
  repeatRewound(): void {
    if (this.toast?.startsWith('Back to:')) this.announce(`Rewound. ${this.toast}`);
  }

  /** An assertive announcement: a decision owed during the opponent's turn (flows F6.1). */
  alert(text: string, source: 'game' | 'coach' = 'game'): void {
    this.onAnnounce?.({ text, kind: 'assertive', source });
    this.assertive = { text, seq: this.assertive.seq + 1, source };
    this.bump();
  }

  protected announceDecision(d: PlayerId): void {
    const v = this.session.view(d);
    const key = `${this.session.actionCount}:${v.decision?.kind}`;
    if (key === this.lastDecisionKey) return;
    this.lastDecisionKey = key;
    const kind = v.decision?.kind;
    if (kind && kind !== 'main') this.focusDecision++;
  }

  protected finish(): void {
    const r = this.session.view(this.me).result;
    // The game is over: no hand stays revealed on the final board (review M3-36).
    if (r && (this.revealHeld || this.revealSticky)) {
      this.revealHeld = false;
      this.revealSticky = false;
    }
    // Its own flag: the region may still hold a defence alert (review M3-28).
    if (r && !this.gameOverAnnounced) {
      this.gameOverAnnounced = true;
      const text = this.ended
        ? `Game over. ${this.ended}`
        : 'winner' in r
          ? `Game over. ${this.hotseat || this.watching ? `${this.config.names[r.winner]} wins` : r.winner === this.me ? 'You win' : 'You lose'} on turn ${this.session.view(this.me).turn.number}.`
          : 'Game over. Draw.';
      this.assertive = { text, seq: this.assertive.seq + 1 };
      // flows F15: then, politely, what can be done next.
      this.say(
        this.watching
          ? 'Watch it again, or a new game.'
          : this.friend
            ? 'Rematch, or Leave.'
            : 'Rematch, or New game.',
      );
      this.stopSkipping('end');
      this.focusDecision++;
    }
    this.bump();
  }

  // -------------------------------------------------------------------------------------------
  // Hotseat seats (flows F13b)
  // -------------------------------------------------------------------------------------------

  private updateSeat(d: PlayerId): void {
    if (!this.hotseat || this.opening()) return;
    // (After the dice nobody has seen a hand yet: the first one is handed over too.)
    if (d === this.seat && this.curtainSeen[d] !== '') return;
    const v = this.session.view(d);
    const defending = v.turn.battleStep !== null && d !== v.turn.activePlayer;
    const key = this.turnKey();
    this.seat = d;
    if (this.revealHeld) this.clearAnnouncements();
    this.revealHeld = false;
    this.revealSticky = false;
    this.recap = null;
    if (defending) this.handVeil = 'hold';
    else if (this.curtainSeen[d] === key) this.handVeil = 'click';
    else {
      this.handVeil = 'none';
      this.curtainFor = d;
      this.curtainSeen[d] = key;
    }
  }

  liftCurtain(): void {
    this.curtainFor = null;
    this.focusDecision++;
    this.bump();
  }

  setReveal(held: boolean, sticky = false): void {
    if (this.handVeil === 'none') return;
    // A sticky (touch) reveal ignores a key or pointer release; only Hide, a commit, blur or a
    // seat change end it.
    if (!held && this.revealSticky) return;
    this.revealSticky = held && sticky;
    if (this.revealHeld === held) {
      this.bump();
      return;
    }
    this.revealHeld = held;
    // What was said while revealed (staging sentences) leaves the live regions with the reveal.
    if (!held) this.clearAnnouncements();
    this.bump();
  }

  /** End any reveal now, sticky included (Hide, blur, commit). */
  endReveal(): void {
    if (!this.revealHeld && !this.revealSticky) return;
    this.revealSticky = false;
    this.revealHeld = false;
    this.clearAnnouncements();
    this.bump();
  }

  private clearAnnouncements(): void {
    this.politeQueue.clear();
    this.polite = { text: '', seq: this.polite.seq + 1 };
    this.assertive = { text: '', seq: this.assertive.seq + 1 };
  }

  showHand(): void {
    if (this.handVeil !== 'click') return;
    this.handVeil = 'none';
    this.bump();
  }

  /** The bottom hand is hidden from whoever else is looking (hotseat). */
  handHidden(): boolean {
    if (!this.hotseat) return false;
    if (this.handVeil === 'hold') return !this.revealHeld;
    return this.handVeil === 'click';
  }

  // -------------------------------------------------------------------------------------------
  // Human actions
  // -------------------------------------------------------------------------------------------

  /**
   * M7 seams, all inert by default. `commitGate` is asked before a human `act()` is applied; 'hold'
   * keeps the action in `heldAction` (the blunder warning offers "Commit anyway", which calls
   * `act(action, id, { skipGate: true })`). `staged` is the action the coach's "Do step 1" has
   * lined up for the player to confirm; `stage` accepts only an action the player could take now.
   */
  commitGate?: CommitGate;
  heldAction: Action | null = null;
  heldIntent: string | undefined;
  staged: Action | null = null;

  stage(action: Action | null): boolean {
    if (action === null) {
      if (this.staged) {
        this.staged = null;
        this.bump();
      }
      return true;
    }
    const k = actionKey(action);
    if (!this.myDecision() || !this.actions().some((a) => actionKey(a) === k)) return false;
    this.staged = action;
    this.bump();
    return true;
  }

  /** The last action a lesson refused, and the card it was about (null: no card). */
  refused: { handle: string | null; n: number } | null = null;

  /** Apply one view action for the screen's player. */
  act(action: Action, intentId?: string, opts?: { skipGate?: boolean }): boolean {
    if (!this.myDecision()) return false;
    const t = this.config.tutorial;
    if (t && !t.allow(action, this.view())) {
      this.refused = { handle: refusedAt(action), n: (this.refused?.n ?? 0) + 1 };
      t.onBlocked(action);
      return false;
    }
    if (this.commitGate && !opts?.skipGate && this.commitGate(action, intentId) === 'hold') {
      this.heldAction = action;
      this.heldIntent = intentId;
      this.bump();
      return false;
    }
    this.heldAction = null;
    this.heldIntent = undefined;
    this.staged = null;
    const by = this.answerer();
    const before = this.session.actionCount;
    if (action.type === 'playCard') {
      const c = this.session
        .view(this.me)
        .zones[this.me].hand.find((x) => x.handle === action.card);
      this.pendingPlay = c?.card ? (this.cards.get(c.card)?.name ?? null) : null;
    } else if (action.type !== 'pick' && action.type !== 'done') this.pendingPlay = null;
    this.coach.noteAction(action);
    const r = this.session.apply(by, action, intentId);
    if (!r.ok) {
      this.coach.unnoteAction();
      this.error = `That move couldn’t be applied. Nothing changed. (${r.error ?? 'unknown'})`;
      this.errorN++;
      this.bump();
      return false;
    }
    this.error = null;
    this.recap = null;
    if (this.hotseat && this.handVeil === 'click') this.handVeil = 'none';
    if (
      action.type === 'mulligan' &&
      action.redraw &&
      this.config.mode === 'ai' &&
      !this.config.tutorial &&
      !this.puzzle
    )
      this.newHand = true;
    this.afterApply(before, by, false);
    void this.pump();
    return true;
  }

  /**
   * Send a staged sequence in order (flows F6 step 5–6), re-reading the view after each action. It
   * pauses, leaving the rest unsent, if the decision changes in a way the player could not predict.
   */
  actSequence(
    actions: Action[],
    intentId = newIntentId(),
  ): { sent: number; paused: string | null } {
    // A defence commit ends any reveal, sticky or held, before the next decision draws (M3-32).
    if (this.revealHeld) this.endReveal();
    const me = this.me;
    let sent = 0;
    const before = this.session.actionCount;
    for (const a of actions) {
      const v = this.session.view(me);
      if (v.decision?.player !== me) break;
      const t = this.config.tutorial;
      if (t && !t.allow(a, this.view())) {
        this.refused = { handle: refusedAt(a), n: (this.refused?.n ?? 0) + 1 };
        t.onBlocked(a);
        break;
      }
      const want =
        a.type === 'block'
          ? 'block'
          : a.type === 'counter' || a.type === 'endCounter'
            ? 'counter'
            : null;
      if (want && v.decision.kind !== want) {
        // The engine skipped a window or asked something new.
        if (v.decision.kind === 'counter' && want === 'block') continue;
        break;
      }
      this.coach.noteAction(a);
      const r = this.session.apply(me, a, intentId);
      if (!r.ok) {
        this.coach.unnoteAction();
        this.error = `That move couldn’t be applied. Nothing changed. (${r.error ?? 'unknown'})`;
        this.errorN++;
        break;
      }
      sent++;
    }
    this.afterApply(before, me, false);
    void this.pump();
    return {
      sent,
      paused: sent < actions.length ? 'Something changed. Check the battle and finish.' : null,
    };
  }

  // -------------------------------------------------------------------------------------------
  // Pacing controls (board.md §5.3)
  // -------------------------------------------------------------------------------------------

  setSpeed(s: Speed): void {
    this.speed = s;
    if (s !== 'step') this.stepWaiting = false;
    this.wake?.();
    this.bump();
  }

  nextMove(): void {
    if (!this.stepWaiting) return;
    this.stepWaiting = false;
    this.wake?.();
    this.bump();
  }

  togglePause(): void {
    this.paused = !this.paused;
    if (!this.paused) this.wake?.();
    this.say(this.paused ? 'Paused.' : 'Resumed.');
    this.bump();
  }

  /** Skip to my decision (flows F21 step 4): never decides for the player. */
  skip(): void {
    if (this.skipping || this.hotseat) return;
    this.skipping = true;
    this.skippedLines = [];
    this.recap = null;
    this.wake?.();
    this.bump();
  }

  private stopSkipping(why: 'decision' | 'end'): void {
    if (!this.skipping) return;
    const lines = this.skippedLines;
    this.skippedLines = [];
    this.skipping = false;
    this.paused = false;
    this.stepWaiting = false;
    if (lines.length) {
      this.recap = lines.slice(-6);
      this.say(`Skipped ${lines.length} moves. ${lines.slice(-3).join(' ')}`);
    } else this.recap = why === 'decision' ? null : this.recap;
  }

  dismissRecap(): void {
    this.recap = null;
    this.bump();
  }

  // -------------------------------------------------------------------------------------------
  // Rewind (flows F11)
  // -------------------------------------------------------------------------------------------

  protected restart(): void {
    // A rewind starts from a settled board: no die is in the air, no step by hand is left over.
    clearTimeout(this.verdictTimer);
    this.verdict = null;
    this.still = diceIn(this.session.view(this.me));
    this.chores = [];
    this.newHand = false;
    this.choreVersion++;
    this.snapshot();
    // A rewound puzzle is a new attempt: its result is announced again (review L-06).
    this.puzzleNoted = false;
    if (this.puzzle && this.toast?.startsWith('Not this time')) this.toast = null;
    // A rewind ends any reveal (review M3-36).
    this.revealHeld = false;
    this.revealSticky = false;
    this.gen++;
    this.pumping = false;
    // Only a game against the AI rewinds (watch mode has none), so one worker holds these ids.
    const ports = Object.values(this.ais);
    for (const port of ports) {
      if (this.aiRequest !== null) port.cancel(this.aiRequest);
      if (this.prefetched) port.cancel(this.prefetched.id);
      if (this.planRequest !== null) port.cancel(this.planRequest);
      // The worker forgets its plan and battle memory (review M5a-11).
      port.reset();
    }
    this.aiRequest = null;
    this.prefetched = null;
    this.planRequest = null;
    this.lastAi = null;
    this.aiTurn = null;
    this.wake?.();
    this.highlight = null;
    this.considering = null;
    this.thinking = false;
    this.stepWaiting = false;
    this.skipping = false;
    this.recap = null;
    this.lastDecisionKey = '';
  }

  private humans(): PlayerId[] {
    return this.hotseat ? ['p1', 'p2'] : [this.config.human];
  }

  private rewound(m: Move | null, label: string): boolean {
    if (!m) {
      this.toast = 'Nothing to rewind.';
      this.bump();
      return false;
    }
    const first = this.session.exportRecord().rewinds.length === 1;
    this.toast = `Back to: before ${label}.${first ? ' Same shuffle: rewinding won’t change your draws.' : ''}`;
    this.say(`Rewound. ${this.toast}`);
    if (this.hotseat) {
      const d = this.session.decider();
      // After a hotseat rewind the decider always gets the curtain, and no veil or reveal state
      // carries over from the undone position (review M3-36).
      if (this.opening()) {
        this.curtainFor = null;
        this.handVeil = 'none';
        this.curtainSeen = { p1: '', p2: '' };
      } else if (d) {
        this.seat = d;
        this.curtainFor = d;
        this.handVeil = 'none';
        this.curtainSeen[d] = this.turnKey();
      }
    }
    this.restart();
    for (const k of [...this.aiWhy.keys()]) if (k >= this.session.actionCount) this.aiWhy.delete(k);
    this.bump();
    void this.pump();
    return true;
  }

  rewindMove(): boolean {
    if (this.config.tutorial) return false;
    this.restart();
    const lines = this.logLines();
    const m = this.session.rewindMove(this.humans());
    return this.rewound(m, m ? moveText(lines, m) : '');
  }

  backToMyLastDecision(): boolean {
    if (this.config.tutorial) return false;
    this.restart();
    const lines = this.logLines();
    const m = this.session.backToLastDecision(this.me);
    return this.rewound(m, m ? moveText(lines, m) : '');
  }

  rewindTo(index: number): boolean {
    if (this.config.tutorial) return false;
    this.restart();
    const lines = this.logLines();
    const ok = this.session.rewindTo(index);
    const m: Move | null = ok
      ? { start: index, end: index + 1, player: this.me, intentId: '', auto: false }
      : null;
    return this.rewound(m, m ? moveText(lines, m) : '');
  }

  forward(): void {
    this.restart();
    if (this.session.forward()) this.toast = 'Forward one move.';
    this.snapshot();
    this.bump();
    void this.pump();
  }

  clearToast(): void {
    this.toast = null;
    this.bump();
  }

  concede(): void {
    const me = this.me;
    this.restart();
    this.session.apply(me, { type: 'concede', player: me });
    this.bump();
    void this.pump();
  }
}

function moveText(lines: LogLine[], m: Move): string {
  const l = lines.find((x) => x.kind === 'move' && x.index === m.start);
  if (!l) return 'that move';
  // A line that starts with a verb reads after "before"; one that starts with a card's name
  // keeps its capital ("before Basil Hawkins cannot attack", not "before basil Hawkins", F13).
  return /^(Play|Give|Attack|Activate|Counter|Block|End|Trigger|Event|Return|Draw|Look|Rest|Set|Add|Reveal|Trash|Chose|Kept|Redrew|Conceded)\b/.test(
    l.text,
  )
    ? l.text.charAt(0).toLowerCase() + l.text.slice(1)
    : l.text;
}
