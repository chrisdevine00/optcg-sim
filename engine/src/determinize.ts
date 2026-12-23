/**
 * Determinization support for AI search (ADR 0005, ARCHITECTURE §4.3). Added in M5a, additive.
 *
 * The AI receives only a player's view. To search, it needs full states that agree with that view:
 * every card it can see where it is, every public fact (modifiers, Once Per Turn marks, the battle,
 * pending effects, the resolution stack) as it is, and a guess for every card it cannot see.
 *
 * - `projectForSearch(state, viewer)` is `project` plus a **skeleton**: the state with every card the
 *   viewer cannot see stripped of its identity (no card id, default flags), every instance id
 *   replaced by a canonical id assigned from public structure alone (player, zone, position), the
 *   RNG removed and projection keys blanked. A reference to a hidden card anywhere outside the zones
 *   (a frame local, a modifier) would say which hidden card it is, so it is replaced by a constant
 *   and the skeleton is marked `opaque`; `determinize` refuses an opaque skeleton. In a server game an
 *   opaque skeleton holds no effect records at all: how many there are can tell something too.
 * - `determinize(view, fill, cards, seed)` puts a card id on every hidden card (the `fill`, keyed by
 *   the view's positional handles such as `p2.hand.3`), rebuilds the definitions from the card data
 *   and seeds a fresh RNG. Instance ids in the result are the canonical ids; `skeleton.handles` maps
 *   the visible ones back to the view's handles, so a search can answer in view actions.
 *
 * The skeleton is a function of what the viewer may see only: two states that differ by a
 * permutation of hidden cards give the same skeleton (the leak property tests check it).
 */
import type { CardId, CardLookup, GameState, InstanceId, PlayerId } from './api.ts';
import { DefTable } from './defs.ts';
import { INSTANCE_ID } from './draft.ts';
import {
  canSee,
  GENERIC_PROMPT,
  handleFor,
  project,
  viewOrder,
  type ProjectedView,
} from './project.ts';
import { historyFor } from './history.ts';
import { isServerGame, seedStreams } from './rng.ts';
import { other, PLAYERS, type History, type State } from './state.ts';

export interface Skeleton {
  /** The state with canonical ids and hidden identities removed. Opaque: pass it to `determinize`. */
  readonly state: unknown;
  /** Canonical id → the viewer's handle, for every card the viewer can see. */
  readonly handles: Record<string, string>;
  /** Canonical id → the positional handle of a hidden card (`p2.hand.3`), which `fill` keys. */
  readonly hidden: Record<string, string>;
  /** A reference outside the zones points at a hidden card; `determinize` refuses such a skeleton. */
  readonly opaque: boolean;
}

export type SearchView = ProjectedView & { readonly skeleton: Skeleton };

export class CannotDeterminize extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CannotDeterminize';
  }
}

const ZONE_ORDER = ['leader', 'characters', 'stage', 'trash', 'hand', 'life', 'deck'] as const;
const ANY_ID = /\$[a-z0-9]{7}/g;
const HIDDEN_REF = '$hidden0';
/** A modifier's source that has gone to a zone the viewer cannot see (not an instance id). */
const SOURCE_GONE = '$gone' as InstanceId;

/**
 * Cards the viewer can identify: in an open area, looked at, known, or being played (all `canSee`; a
 * card is revealed when it is paid for, CR 2-7-2), or the viewer's own Life card on a damage
 * decision (they decide on it).
 */
export function seenBy(s: State, viewer: PlayerId): Set<InstanceId> {
  const out = new Set<InstanceId>();
  for (const id of Object.keys(s.cards)) if (canSee(s, id, viewer)) out.add(id);
  for (const f of s.stack) {
    if (f.f === 'damage' && f.pending && s.cards[f.pending]?.owner === viewer) out.add(f.pending);
  }
  return out;
}

/**
 * The resolution stack holds nothing but the turn frame waiting in its Main step: no effect, battle
 * or damage is part-way through, so nothing on the stack can name a hidden card.
 */
function atTurnMain(s: State): boolean {
  const top = s.stack[s.stack.length - 1];
  return s.stack.length === 1 && top?.f === 'turn' && top.step === 'main';
}

const canonical = (n: number): string => '$k' + n.toString(36).padStart(6, '0');

/** The search skeleton of `s` for `viewer` (see the file comment). */
export function skeletonOf(s: State, viewer: PlayerId): Skeleton {
  const seen = seenBy(s, viewer);
  const ids = new Map<InstanceId, string>();
  const handles: Record<string, string> = {};
  const hidden: Record<string, string> = {};
  let n = 0;
  const assign = (id: InstanceId, p: PlayerId, zone: string, i: number): void => {
    if (ids.has(id)) return;
    const cid = canonical(n++);
    ids.set(id, cid);
    // The viewer's handle for a card it can see is the one its view and view actions use.
    if (seen.has(id)) handles[cid] = handleFor(viewer, id, s.cards[id]!.key);
    else hidden[cid] = `${p}.${zone}.${i}`;
  };
  for (const p of PLAYERS) {
    for (const zone of ZONE_ORDER) {
      const { ids: list, lead } = viewOrder(s, viewer, p, zone);
      list.forEach((id, i) => assign(id, p, zone, i - lead));
    }
  }
  s.resolving.forEach((id, i) => assign(id, s.cards[id]!.owner, 'resolving', i));

  let opaque = false;
  let stale = 0;
  const staleIds = new Map<string, string>();
  const rename = (raw: string): string =>
    raw.replace(ANY_ID, (id) => {
      const c = ids.get(id);
      if (c !== undefined) {
        if (seen.has(id)) return c;
        opaque = true;
        return HIDDEN_REF;
      }
      // An id no card holds any more (a stale reference): keep only its identity.
      let st = staleIds.get(id);
      if (st === undefined) {
        st = '$s' + (stale++).toString(36).padStart(6, '0');
        staleIds.set(id, st);
      }
      return st;
    });
  /** Does this raw value name a card the viewer cannot see? */
  const namesHidden = (v: unknown): boolean =>
    typeof v === 'string' && [...v.matchAll(ANY_ID)].some((m) => ids.has(m[0]) && !seen.has(m[0]));
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return rename(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(o)) out[rename(k)] = walk(x);
      // A record about a hidden card also carries its printed id (`cardId`) or a label derived
      // from it: blank them too (review M5a-02).
      if (namesHidden(o.card)) {
        if ('cardId' in out) out.cardId = '';
        if ('label' in out) out.label = '';
      }
      return out;
    }
    return v;
  };
  // A decision another player owes was built from their private information (a face-down Life
  // card's name in a damage prompt, looked-at cards in order labels, how many hidden cards
  // qualify). The viewer gets only its public shape, as `project` gives it, and the skeleton is
  // opaque: nothing can be searched from it (review M5a-02).
  // One exception (M7 WP3, the opponent's-turn threat check): a Main decision with an empty
  // resolution stack is the opponent's turn waiting for its next action. It is built from no card
  // (its shape is its kind, its player and a fixed prompt), so the skeleton keeps it, in the same
  // public shape, and is searchable. Every other foreign decision stays opaque.
  const owed = s.decision;
  const foreign = owed !== null && owed.player !== viewer;
  const foreignMain = foreign && owed.kind === 'main' && atTurnMain(s);
  if (foreign && !foreignMain) opaque = true;
  const decision = foreign
    ? ({
        kind: owed.kind,
        player: owed.player,
        prompt: GENERIC_PROMPT[owed.kind],
      } as State['decision'])
    : s.decision;

  const cards: State['cards'] = {};
  for (const [id, cid] of ids) {
    const c = s.cards[id]!;
    cards[cid] = seen.has(id)
      ? { ...c, key: '' }
      : {
          card: '',
          owner: c.owner,
          zone: c.zone,
          rested: false,
          faceUp: false,
          don: 0,
          played: -1,
          key: '',
        };
  }
  const zone = (list: InstanceId[]) => list.map((id) => ids.get(id)!);
  const players = {} as State['players'];
  for (const p of PLAYERS) {
    const ps = s.players[p];
    players[p] = {
      ...ps,
      deck: zone(ps.deck),
      hand: zone(viewOrder(s, viewer, p, 'hand').ids as InstanceId[]),
      life: zone(ps.life),
      leader: ids.get(ps.leader)!,
      characters: zone(ps.characters),
      stage: zone(ps.stage),
      trash: zone(ps.trash),
    };
  }
  // The other player's knowledge of cards hidden from the viewer is dropped (what they know is
  // not the viewer's to see); the viewer's own knowledge is visible by definition.
  const known = {
    [viewer]: s.known[viewer].filter((id) => ids.has(id)).map((id) => ids.get(id)!),
    [other(viewer)]: s.known[other(viewer)]
      .filter((id) => seen.has(id) && ids.has(id))
      .map((id) => ids.get(id)!),
  } as State['known'];
  // A player knows what is in their own deck, if not where.
  const hist = historyFor(
    s,
    [...ids.keys()].filter((id) => seen.has(id) || s.cards[id]!.owner === viewer),
  );
  const blankKeys = <T extends { key: string }>(x: T): T => ({ ...x, key: '' });
  const records = walk({
    battle: s.battle && { ...s.battle, keys: { attacker: '', target: '' } },
    stack: s.stack,
    decision,
    // A modifier keeps the card that made it as `source`. Once that card has gone to a zone the
    // viewer cannot see (a Character returned to its owner's hand), the reference would name a
    // hidden card and make the skeleton opaque, though the search never needs it: outside
    // replacements, `source` only marked the modifier as an effect's when it was made. It becomes
    // SOURCE_GONE, the same for every hidden card, so nothing is revealed and the opponent's Main
    // stays searchable (nightly leak property, 2026-11-28). A replacement modifier keeps its
    // source (it is the replacement's `self`), so a hidden one still makes the skeleton opaque.
    mods: s.mods.map((m) =>
      m.kind !== 'replacement' && m.source !== null && ids.has(m.source) && !seen.has(m.source)
        ? { ...m, source: SOURCE_GONE }
        : m,
    ),
    pending: s.pending.map(blankKeys),
    oncePerTurn: s.oncePerTurn,
    delayed: s.delayed.map(blankKeys),
  }) as Pick<
    State,
    'battle' | 'stack' | 'decision' | 'mods' | 'pending' | 'oncePerTurn' | 'delayed'
  >;
  // Renaming hides which card a record names, not that there is one: a frame part-way through a
  // search of the deck lists the cards that match (`look`), so its length says how many the deck
  // holds. An opaque skeleton is never searched, so in a server game it carries no such record at
  // all, and nothing that counts them (the numbers of stale ids below, `nextMod`). A decision stays:
  // it is the viewer's own, or already in its public shape. Other games keep the skeleton they had.
  const bare = opaque && isServerGame(s);
  if (bare) {
    Object.assign(records, {
      battle: null,
      stack: [],
      mods: [],
      pending: [],
      oncePerTurn: [],
      delayed: [],
    } satisfies Partial<State>);
    staleIds.clear();
    stale = 0;
  }
  const out: State = {
    ...records,
    // `battled` names cards (OP12-020), so it is renamed like every other reference.
    ...(hist ? { hist: walk(hist) as History } : {}),
    ...(s.extra ? { extra: s.extra } : {}),
    ...(s.deckOutDue ? { deckOutDue: s.deckOutDue } : {}),
    v: s.v,
    rng: 0,
    idRng: 0,
    turn: s.turn,
    active: s.active,
    first: s.first,
    phase: s.phase,
    defs: {},
    cards,
    players,
    resolving: zone(s.resolving),
    result: s.result,
    nextMod: bare ? 0 : s.nextMod,
    setup: s.setup,
    renames: [],
    known,
  };
  return { state: out, handles, hidden, opaque };
}

/** `project` plus the search skeleton (see the file comment). */
export function projectForSearch(s: State, viewer: PlayerId): SearchView {
  return { ...project(s, viewer), skeleton: skeletonOf(s, viewer) };
}

/**
 * A full state that agrees with `view`, with `fill` naming every hidden card (keyed by positional
 * handle, as in the view's zones). Throws `CannotDeterminize` for an opaque skeleton or a missing
 * or unknown fill.
 *
 * With `entropy` (see `GameSetup.entropy`) the state is a server game too, so it asks what a server
 * game asks. It is a guess like any other: the real game's entropy is not in the view, and any key does.
 * It then also has the effects under way whose card is in no zone the view names (placed at the bottom of
 * the deck as its own cost), and throws if one of those cards is unknown: such an effect would do nothing,
 * and a player who asks what a move does would be told so. The AI's search, which gives no `entropy`,
 * is left as it was.
 */
export function determinize(
  view: SearchView,
  fill: Readonly<Record<string, CardId>>,
  cards: CardLookup,
  seed: number,
  entropy?: string,
): GameState {
  const sk = view.skeleton;
  if (sk.opaque)
    throw new CannotDeterminize(
      'A public reference points at a hidden card; search from the view.',
    );
  const s = structuredClone(sk.state) as State;
  for (const [cid, pos] of Object.entries(sk.hidden)) {
    const card = fill[pos];
    if (!card) throw new CannotDeterminize(`No card given for ${pos}.`);
    s.cards[cid] = { ...s.cards[cid]!, card };
  }
  const defs = new DefTable(cards);
  try {
    for (const c of Object.values(s.cards)) defs.get(c.card);
    for (const p of PLAYERS) defs.get(s.setup.leader[p]);
    if (entropy !== undefined) {
      for (const f of s.stack) if (f.f === 'effect') defs.get(f.cardId);
      for (const e of [...s.pending, ...s.delayed]) defs.get(e.cardId);
    }
  } catch (e) {
    throw new CannotDeterminize(e instanceof Error ? e.message : String(e));
  }
  s.defs = defs.defs;
  Object.assign(s, seedStreams(seed, entropy));
  return s as unknown as GameState;
}

/** True for a canonical or engine instance id (search maps these back to handles). */
export const isInstanceId = (v: string): boolean => INSTANCE_ID.test(v);
