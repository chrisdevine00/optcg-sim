/**
 * A stand-in for a friend game's position, made on this device from what the seat is shown, to answer
 * questions about its own moves at once: why not, what would it do, would this defense hold. The game
 * itself is on the server, and what is legal is the server's to say (remote-session.ts).
 *
 * Every card the seat cannot see is `MIRROR_FILL` here. So an answer that rests on such a card (one
 * turned up, or one drawn), or on a shuffle or a random pick, is not given: these methods say that they
 * do not know.
 */
import {
  CannotDeterminize,
  determinize,
  handleFor,
  queries,
  reduce,
  type Action,
  type CardLookup,
  type Decision,
  type GameEvent,
  type GameState,
  type Intent,
  type PlayerId,
  type Preview,
  type ProjectedView,
  type Reason,
  type SearchView,
} from '@optcg/engine';
import { GameSession, type Simulation } from '../session/index.ts';

/** ST01-003 Karoo: a Character with no text and no keyword. Its card data must be loaded. */
export const MIRROR_FILL = 'ST01-003';

/**
 * Makes the mirror ask what the server asks (a choice of hidden cards waits for `done`, "choose how
 * to pay" may have one option). Not a secret, and nothing like the real game's: any key does.
 */
const MIRROR_ENTROPY = '0'.repeat(32);

/** The position with every hidden card a placeholder. Null when it cannot be made. */
export function mirrorFrom(search: SearchView, cards: CardLookup): GameState | null {
  const fill: Record<string, string> = {};
  for (const position of Object.values(search.skeleton.hidden)) fill[position] = MIRROR_FILL;
  try {
    return determinize(search, fill, cards, 1, MIRROR_ENTROPY);
  } catch (e) {
    if (e instanceof CannotDeterminize) return null;
    throw e;
  }
}

export class Mirror {
  private readonly seat: PlayerId;
  private readonly session: GameSession;
  /** Server handle → the mirror's id of the card, and the mirror's handle → the server's. */
  private readonly ids = new Map<string, string>();
  private readonly handles = new Map<string, string>();

  constructor(
    private readonly search: SearchView,
    cards: CardLookup,
    private readonly state: GameState,
    { handles }: { handles: Readonly<Record<string, string>> } = search.skeleton,
  ) {
    this.seat = search.player;
    this.session = GameSession.mirror(cards, state);
    // The skeleton has no projection keys, so the mirror's own handles are not the server's.
    for (const [id, handle] of Object.entries(handles)) {
      this.ids.set(handle, id);
      this.handles.set(handleFor(this.seat, id, ''), handle);
    }
  }

  static of(search: SearchView, cards: CardLookup): Mirror | null {
    const state = mirrorFrom(search, cards);
    return state && new Mirror(search, cards, state);
  }

  whyNot(intent: Intent): Reason | null {
    return this.session.whyNot(this.seat, rename(intent, this.ids));
  }

  /** Null for a move it cannot follow. An attack it cannot follow to the end is `battleUndecided`. */
  preview(viewAction: Action): Preview | null {
    const action = rename(viewAction, this.ids);
    // As the engine's `preview`: the other player does nothing at each window.
    if (!this.follows([action], (d) => d.player !== this.seat)) {
      if (action.type !== 'attack') return null;
      const { p1, p2 } = this.search.zones;
      return {
        cards: {},
        life: { p1: p1.life.length, p2: p2.life.length },
        ko: [],
        gameOver: false,
        battleUndecided: true,
      };
    }
    const preview = this.session.preview(this.seat, action);
    return preview && rename(preview, this.handles);
  }

  optionalCostPayable(viewAction: Action): boolean | null {
    const action = rename(viewAction, this.ids);
    return this.follows([action]) ? this.session.optionalCostPayable(this.seat, action) : null;
  }

  pendingLifeCard(): string | null {
    return this.session.pendingLifeCard(this.seat);
  }

  /** Null when it cannot be known. A card drawn on the way is face down in the view it gives. */
  simulate(staged: readonly Action[]): Simulation | null {
    const actions = staged.map((a) => rename(a, this.ids));
    // As `GameSession.simulate`: this player does nothing at each window left in the battle.
    const own = (d: Decision, s: GameState) =>
      d.player === this.seat && queries.turn(s).battleStep !== null;
    if (!this.follows(actions, own)) return null;
    const sim = rename(this.session.simulate(this.seat, actions), this.handles);
    return { ...sim, view: this.veil(sim.view) };
  }

  /** Turns the placeholders in the seat's own hand face down, and takes back what they could do. */
  private veil(view: ProjectedView): ProjectedView {
    const known = new Set(this.handles.values());
    const veiled = new Set<string>();
    const hand = view.zones[this.seat].hand.map((c, i) => {
      if (c.card !== MIRROR_FILL || known.has(c.handle)) return c;
      veiled.add(c.handle);
      return {
        handle: `${this.seat}.hand.${i}`,
        card: null,
        rested: false,
        faceUp: false,
        don: 0,
        power: null,
        cost: null,
        keywords: [],
      };
    });
    if (veiled.size === 0) return view;
    return {
      ...view,
      zones: { ...view.zones, [this.seat]: { ...view.zones[this.seat], hand } },
      actions: view.actions.filter((a) => !Object.values(a).some((v) => veiled.has(v as string))),
    };
  }

  /**
   * Plays `actions`, then the do-nothing answer while `answers` says so. False when the real game may
   * go another way: a placeholder was turned up or looked at, or something was left to chance.
   */
  private follows(
    actions: readonly Action[],
    answers: (d: Decision, s: GameState) => boolean = () => false,
  ): boolean {
    const hidden = new Set<unknown>(Object.keys(this.search.skeleton.hidden));
    let s = this.state;
    let sure = true;
    const play = (a: Action): void => {
      const step = reduce(s, a);
      s = step.state;
      if (step.events.some((e) => turnsUp(e, hidden)) || drawsOf(s) !== drawsOf(this.state))
        sure = false;
    };
    try {
      for (const a of actions) play({ ...a, player: this.seat });
      for (let i = 0; i < 64; i++) {
        const d = queries.decision(s);
        const answer = d && answers(d, s) ? doNothing(d) : null;
        if (!answer) break;
        play(answer);
      }
    } catch {
      // Not legal: whoever asked is told so by the session's own answer.
    }
    return sure;
  }
}

/** Does `e` show which card one of `hidden` is? (A card keeps its id until it leaves the field.) */
function turnsUp(e: GameEvent, hidden: ReadonlySet<unknown>): boolean {
  if (e.type === 'CardsLooked') return true;
  if (!hidden.has(e.instance)) return false;
  if (e.type !== 'CardMoved') return e.type === 'CardRevealed' || e.type === 'TriggerRevealed';
  // [Banish]: that a Life card is trashed is known, and nothing rests on which one it is.
  return (e.faceUp === true || e.revealed === true) && e.reason !== 'banish';
}

/**
 * How far the state's random numbers have been used: a shuffle, or a pick "without looking", which has
 * no event of its own. A state is opaque to the app, and this is all that is read of it.
 */
const drawsOf = (s: GameState): number => (s as unknown as { rng: { pos: number } }).rng.pos;

function doNothing({ kind, player }: Decision): Action | null {
  switch (kind) {
    case 'block':
      return { type: 'block', blocker: null, player };
    case 'counter':
      return { type: 'endCounter', player };
    case 'trigger':
      return { type: 'trigger', activate: false, player };
    case 'optional':
      return { type: 'optional', accept: false, player };
    default:
      return null;
  }
}

/** `x` with every name of a card in `names` replaced, also as a key and in `<card>#<ability>`. */
function rename<T>(x: T, names: ReadonlyMap<string, string>): T {
  const name = (s: string): string => {
    const [card = s] = s.split('#', 1);
    return (names.get(card) ?? card) + s.slice(card.length);
  };
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return name(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v === null || typeof v !== 'object') return v;
    return Object.fromEntries(Object.entries(v).map(([k, y]) => [name(k), walk(y)]));
  };
  return walk(x) as T;
}
