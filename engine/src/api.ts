/**
 * Public engine API, frozen at the start of M2 (PLAN §5, ADR 0003, ADR 0013).
 * Tests, the AI and the app depend only on what this file exports. Changing a shape here is an
 * ADR-level decision: record it in docs/DECISIONS.md and update the independent tests.
 * See docs/ARCHITECTURE.md §2 for the model behind these types.
 */
import type { Card } from '@optcg/cards';

export type PlayerId = 'p1' | 'p2';
/** Engine instance id of one physical card (ARCHITECTURE §2.2). Opaque; never parse it. */
export type InstanceId = string;
/** Printed card number, e.g. `OP17-039`. */
export type CardId = string;

export type ZoneName =
  'deck' | 'hand' | 'life' | 'leader' | 'characters' | 'stage' | 'trash' | 'donDeck' | 'costArea';

export type Phase = 'setup' | 'refresh' | 'draw' | 'don' | 'main' | 'end';
export type BattleStep = 'attack' | 'block' | 'counter' | 'damage' | 'end';

/** Card data is injected, so the engine never loads JSON or touches the network. */
export type CardLookup = (id: CardId) => Card | undefined;

// ---------------------------------------------------------------------------------------------
// Starting a game
// ---------------------------------------------------------------------------------------------

export interface DeckSpec {
  leader: CardId;
  /** The deck's card ids, one per copy (50; 40 in a sealed game); validated by the engine at start. */
  main: CardId[];
  /** Cards not out yet may be played (the deck builder's "Allow preview cards"). */
  allowPreview?: boolean;
}

export interface GameSetup {
  seed: number;
  /**
   * A secret for a game whose players must not be able to work out hidden cards (friend play): 128
   * random bits from a cryptographic source, as exactly 32 lowercase hex digits. All of the game's
   * randomness then comes from it and none from `seed`. It is saved with the game, so anything that
   * holds a record or a full state holds the secret: show neither, nor a state hash, to a player
   * before the game is over. Omitted: the game is played from `seed`, as always.
   */
  entropy?: string;
  cards: CardLookup;
  decks: Record<PlayerId, DeckSpec>;
  /**
   * `sealed`: both decks are checked as sealed decks (40 cards, any colours, no copy limit, an
   * event Leader: deck.ts). Omitted: the CR deck rules (50 cards). Saved with the game, so a
   * sealed game replays (ADR 0016).
   */
  format?: 'sealed';
  /**
   * Who chooses first or second (CR 5-2-1-4), when that is already settled. Omitted: the players
   * roll for it (`dice`), or the seed picks one of them unseen.
   */
  chooser?: PlayerId;
  /**
   * The game opens with a die roll (CR 5-2-1-4 "some other means"): each player rolls one die in a
   * `roll` decision, the higher number chooses first or second, a tie rolls again. Not together
   * with `chooser`. Omitted: no roll, as every game before 2026-12-27 was played.
   */
  dice?: true;
}

/** One round of the opening die roll: what each player has rolled so far. */
export type DiceRound = Partial<Record<PlayerId, number>>;

/** One card placed by a scenario. A bare card id means: active, no DON!! given, not played this turn. */
export interface CardPlacement {
  card: CardId;
  rested?: boolean;
  /** Number of DON!! given to this card (Leader or Character only). */
  don?: number;
  /** Characters only: true means it was played this turn (summoning sickness, CR 3-7-4). */
  playedThisTurn?: boolean;
  /** Life only: placed face up (CR 3-10-2-1). */
  faceUp?: boolean;
}

export interface PlayerSpec {
  leader: CardId | CardPlacement;
  hand?: CardId[];
  /** Top of deck first. Omitted: the rest of `decklist` (or nothing) shuffled with the seed. */
  deck?: CardId[];
  /** Top of Life first. Omitted: no Life cards. */
  life?: (CardId | CardPlacement)[];
  characters?: (CardId | CardPlacement)[];
  stage?: CardId | CardPlacement;
  /** Top of trash first. */
  trash?: CardId[];
  /** DON!! cards in the cost area. */
  costArea?: { active: number; rested: number };
  /** DON!! cards still in the DON!! deck. Default: 10 minus every DON!! placed elsewhere. */
  donDeck?: number;
  /** Optional 50-card list used to fill an omitted `deck` (sampled with the seed). */
  decklist?: CardId[];
}

/** A described board position (ADR 0013). Validated by `checkInvariants`; invalid specs throw. */
export interface ScenarioSpec {
  seed: number;
  cards: CardLookup;
  turn: number;
  activePlayer: PlayerId;
  firstPlayer: PlayerId;
  /** Phase to start in. Default `main`, with the active player owing a `main` decision. */
  phase?: Phase;
  p1: PlayerSpec;
  p2: PlayerSpec;
}

// ---------------------------------------------------------------------------------------------
// Decisions and actions (ARCHITECTURE §2.3). Every action may carry an intentId that groups the
// engine actions of one player-level move; the engine copies it onto the events it causes.
// ---------------------------------------------------------------------------------------------

/** DON!! are chosen by location class, not by instance (effect-dsl.md E-D4). */
/** `Omit` that distributes over a union (plain `Omit` collapses a union to its common keys). */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type DonClass =
  { from: 'costActive' } | { from: 'costRested' } | { from: 'given'; card: InstanceId };

/**
 * A named option in a `choose` decision (added in M4a): a mode of "choose one" (OP17-049), or
 * "top" / "bottom" of the deck (OP17-050). `Decision.options` lists the ids with labels.
 */
export interface OptionChoice {
  option: string;
}

/** What a decision is for (added in M4a; `Decision.purpose`). */
export type DecisionPurpose =
  'cost' | 'target' | 'mode' | 'order' | 'use' | 'replacement' | 'characterLimit';

export type Action = (
  | { type: 'roll' }
  | { type: 'chooseFirst'; goFirst: boolean }
  | { type: 'mulligan'; redraw: boolean }
  | { type: 'playCard'; card: InstanceId }
  | { type: 'giveDon'; target: InstanceId }
  | { type: 'activate'; card: InstanceId; ability: string }
  | { type: 'attack'; attacker: InstanceId; target: InstanceId }
  | { type: 'endTurn' }
  | { type: 'block'; blocker: InstanceId | null }
  | { type: 'counter'; card: InstanceId; target: InstanceId }
  | { type: 'endCounter' }
  | { type: 'trigger'; activate: boolean }
  | { type: 'optional'; accept: boolean }
  | { type: 'pick'; choice: InstanceId | DonClass | OptionChoice }
  | { type: 'done' }
  | { type: 'order'; first: string }
  | { type: 'concede' }
) & { player: PlayerId; intentId?: string };

export type DecisionKind =
  | 'roll'
  | 'chooseFirst'
  | 'mulligan'
  | 'main'
  | 'block'
  | 'counter'
  | 'trigger'
  | 'optional'
  | 'choose'
  | 'order';

export interface Decision {
  kind: DecisionKind;
  player: PlayerId;
  /** Human-readable prompt, e.g. "Choose up to 1 of your opponent's Characters with 4000 power or less". */
  prompt: string;
  /** For `choose`: how many picks are still allowed and required. */
  min?: number;
  max?: number;
  /**
   * Added in M4a. What the decision is for: paying a cost, choosing targets, a mode, an order,
   * whether to use an optional effect, whether to apply a replacement.
   */
  purpose?: DecisionPurpose;
  /**
   * Added in M4a. The effect the decision belongs to: the source card (`instance` in full-state
   * queries, `handle` in a view), its card id, the ability id and a short label.
   */
  source?: {
    card: CardId;
    ability: string;
    label?: string;
    instance?: InstanceId;
    handle?: string;
  };
  /**
   * Added in M4a. Named options: for `choose` over modes or deck positions (picked with
   * `{ option: id }`), and for `order` (answered with `{ type: 'order', first: id }`). In a view the
   * ids of cards are handles; an effect's id is `<handle>#<ability>`.
   */
  options?: { id: string; label: string }[];
}

export type GameResult = { winner: PlayerId; reason: string } | { draw: 'bothLost' | 'loop' };

// ---------------------------------------------------------------------------------------------
// Observing a game. Tests read the game through these queries, never through GameState fields.
// ---------------------------------------------------------------------------------------------

export interface CardView {
  instance: InstanceId;
  card: CardId;
  owner: PlayerId;
  zone: ZoneName;
  rested: boolean;
  faceUp: boolean;
  /** DON!! given to this card. */
  don: number;
  /** Current values from `derive` (ARCHITECTURE §2.5). Null where the category has none. */
  power: number | null;
  cost: number | null;
  keywords: string[];
  /** Added in M4a. Current Counter value (hand cards include permanent grants, CR 2-10-4). */
  counter?: number | null;
  /**
   * What playing this hand card from hand costs its owner now, present only when it differs from
   * `cost`: a permanent reduction (OP18-097) or a pending one-shot discount (`playCostOf`).
   */
  playCost?: number;
  /** Added in M4a. Set while an effect says it cannot attack. */
  cannotAttack?: boolean;
  /**
   * What each attack by this card costs its controller while an effect puts a price on its attacks
   * (OP-08 wave G1, OP08-043): in words ("trash 2 cards from your hand") and as the number of hand
   * cards it trashes. Public.
   */
  attackCost?: { text: string; hand: number };
  /** Added in M4a. Set while its effects are negated (CR 8-2). */
  negated?: boolean;
  /** Set while an effect keeps it from becoming active in a Refresh Phase (OP13-040). Public. */
  noRefresh?: boolean;
  /**
   * Added in M5a. The turn it was played into the Character or Stage area (summoning sickness,
   * CR 3-7-4), or -1. Public: both players saw it played.
   */
  played?: number;
}

/** Opaque game state (ARCHITECTURE §2.2). Plain JSON; never mutate it. */
export interface GameState {
  readonly __brand: 'GameState';
}

/** Every event type the engine emits (ARCHITECTURE §2.8). */
export type GameEventType =
  | 'GameStarted'
  | 'ScenarioStarted'
  /** The opening die roll: `player` rolled `value` in `round` (from 1). */
  | 'DieRolled'
  /**
   * Both have rolled in `round` (`p1`, `p2`: the numbers): `winner` chooses first or second, or null
   * for a tie, which is rolled again.
   */
  | 'RollDecided'
  | 'FirstPlayerChosen'
  | 'Mulligan'
  | 'Shuffled'
  | 'LifePlaced'
  | 'TurnStarted'
  | 'TurnEnded'
  /** OP-05 wave G6: `player` will take an extra turn after this one (OP05-119). */
  | 'ExtraTurnGranted'
  | 'PhaseChanged'
  | 'Refreshed'
  | 'MainPhaseEnded'
  | 'DonPlaced'
  | 'DonGiven'
  | 'DonRested'
  | 'DonReturned'
  | 'CardMoved'
  | 'CardRevealed'
  | 'CardPlayed'
  | 'EventActivated'
  | 'Rested'
  | 'SetActive'
  | 'PowerModified'
  | 'ModifierAdded'
  | 'ModifierExpired'
  | 'AttackDeclared'
  | 'BlockerActivated'
  | 'NoBlock'
  | 'CounterPlayed'
  | 'DamageStep'
  | 'DamageDealt'
  | 'TriggerRevealed'
  | 'KO'
  | 'KOPrevented'
  | 'ReplacementApplied'
  | 'ReplacementDeclined'
  | 'EffectActivated'
  | 'EffectResolved'
  | 'BattleEnded'
  | 'Conceded'
  | 'LoopDetected'
  | 'GameEnded'
  | 'Anomaly'
  // Added in M4a.
  | 'CardsLooked'
  | 'ModeChosen'
  | 'EffectDeclined'
  // Added in M6b wave 1: Life cards turned face-down (a cost); no card is named.
  | 'LifeTurnedFaceDown'
  // Added in M6b wave 7: a Life card looked at goes back to the top or bottom (`position`), or the
  // whole Life area is put back in an order (G64); a given DON!! card moves from one card to
  // another (G65); an attack's target is changed (D3). None names a hidden card.
  | 'LifeCardPlaced'
  | 'LifeReordered'
  | 'DonMoved'
  | 'AttackRedirected';

export interface GameEvent {
  type: GameEventType;
  intentId?: string;
  [key: string]: unknown;
}

/** One card as a player sees it. A hidden card has `card: null` and a positional handle. */
export interface ViewCard {
  handle: string;
  card: CardId | null;
  rested: boolean;
  faceUp: boolean;
  don: number;
  power: number | null;
  cost: number | null;
  keywords: string[];
  /** Added in M4a: see `CardView`. Present only for cards the viewer can see. */
  counter?: number | null;
  /** What playing this hand card costs now, when it differs from `cost` (see `CardView.playCost`). */
  playCost?: number;
  cannotAttack?: boolean;
  /** What each attack by it costs (see `CardView.attackCost`). */
  attackCost?: { text: string; hand: number };
  negated?: boolean;
  noRefresh?: boolean;
}

/** What one player may see (ARCHITECTURE §2.7). Hidden cards carry no card id. */
export interface PlayerView {
  readonly player: PlayerId;
  readonly decision: Decision | null;
  /** The legal actions for `player`, empty unless `player` owes the current decision. */
  readonly actions: Action[];
  /**
   * For a `choose` of two or more: every card that can be part of the answer, in the order the picks
   * are sent. `actions` has only those that can be picked next. Absent where the two are the same.
   */
  readonly picks?: Action[];
  readonly turn: {
    number: number;
    activePlayer: PlayerId;
    phase: Phase;
    battleStep: BattleStep | null;
    /** OP-05 wave G6: present while the turn under way is an extra turn (OP05-119). */
    extra?: true;
  };
  readonly result: GameResult | null;
  /** Every zone of both players. Hidden cards have card: null and a handle re-keyed per ARCH §2.7. Zone lengths are always public (CR 3-1-4). */
  readonly zones: Record<PlayerId, Record<ZoneName, ViewCard[]>>;
  readonly don: Record<PlayerId, { deck: number; active: number; rested: number; given: number }>;
  /**
   * The opening die rolls, one entry a round, while a game with `GameSetup.dice` is being set up
   * (empty before the first roll). Public. Absent in every other game and once turn 1 begins.
   */
  readonly rolls?: DiceRound[];
  readonly __brand: 'PlayerView';
}

/** Something the player tried or hovered, for `whyNot`: an action that may not be legal. */
export type Intent = DistributiveOmit<Action, 'player' | 'intentId'>;

export interface Reason {
  /** Plain-language explanation, e.g. "Active Characters can't be attacked." */
  text: string;
  /** Rule or ruling it rests on, e.g. "CR 7-1-1-2". */
  rule?: string;
}

/** What would happen if `action` were applied now: used by the battle panel and blunder warning. */
export interface Preview {
  /** Changed values, keyed by instance: power, cost, zone. */
  cards: Record<InstanceId, { power?: number | null; zone?: ZoneName }>;
  life: Record<PlayerId, number>;
  /** Cards that would be K.O.'d. */
  ko: InstanceId[];
  /** True when the action ends the game. */
  gameOver: boolean;
  /**
   * True when `action` is an attack whose Damage Step was not reached: the preview stopped at a
   * decision that the acting player owes first (a [When Attacking] to use or decline), so
   * `life`, `ko` and `cards` do not say how the battle ends.
   */
  battleUndecided: boolean;
}

/** A whole game (ADR 0004). Replaying `actions` from `start` reproduces the same summaryHash. */
export interface GameRecord {
  versions: { engine: string; cards: string; scripts: string };
  start: { setup: Omit<GameSetup, 'cards'> } | { scenario: Omit<ScenarioSpec, 'cards'> };
  actions: Action[];
}

export interface Step {
  state: GameState;
  events: GameEvent[];
}

export interface Queries {
  decision(state: GameState): Decision | null;
  result(state: GameState): GameResult | null;
  turn(state: GameState): {
    number: number;
    activePlayer: PlayerId;
    phase: Phase;
    battleStep: BattleStep | null;
    /** OP-05 wave G6: present while the turn under way is an extra turn (OP05-119). */
    extra?: true;
  };
  /** Cards in a zone, top first for ordered zones. */
  zone(state: GameState, player: PlayerId, zone: ZoneName): CardView[];
  card(state: GameState, instance: InstanceId): CardView;
  don(
    state: GameState,
    player: PlayerId,
  ): { deck: number; active: number; rested: number; given: number };
  /** Added in M5a: the battle in progress (attacker, current target, Blocker), or null. */
  battle(
    state: GameState,
  ): { attacker: InstanceId; target: InstanceId; blocker: InstanceId | null } | null;
  /** Added in M5a: Once Per Turn abilities already used this turn, as `{ card, ability }`. */
  usedThisTurn(state: GameState): { card: InstanceId; ability: string }[];
  /**
   * Held wave G3 (OP15-022): the players whose deck-out loss is due at the end of the turn under
   * way ("you lose at the end of the turn in which your deck becomes 0 cards"). Empty in every other
   * game.
   */
  deckOutDue(state: GameState): PlayerId[];
}

export class IllegalAction extends Error {
  constructor(
    message: string,
    readonly action: Action,
  ) {
    super(message);
    this.name = 'IllegalAction';
  }
}
