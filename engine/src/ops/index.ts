/**
 * Atomic operations: the single choke point every state change goes through (ARCHITECTURE §2.4,
 * ADR 0013, effect-dsl E-D3). Rule processing (CR 9-1-2) runs after each operation that can meet a
 * defeat condition, so a defeat lands mid-resolution exactly where the CR puts it.
 *
 * Replacement effects are collected by the frames that call these (the K.O. frame in `flow.ts`),
 * because a "may" replacement has to suspend for a decision. These functions are the final,
 * unreplaceable step.
 */
import type { GameEvent, InstanceId, PlayerId } from '../api.ts';
import { deriveLive, isNegated, mayCarry, restBlocked } from '../derive.ts';
import type { Draft } from '../draft.ts';
import { faceUpLifeToDeckBottom } from '../effects/eval.ts';
import { gameShuffle } from '../rng.ts';
import { other, type Cause, type Modifier, type PlayerState, type Zone } from '../state.ts';

/**
 * Callbacks the interpreter registers (flow.ts), so an operation can raise an event without this
 * module importing the frames that own the pending queue.
 */
export const hooks: {
  /** A card left `owner`'s Life area for zone `to` (OP-05 wave G4 reads `to`). */
  lifeRemoved?: (d: Draft, owner: PlayerId, to: Zone) => void;
  /** `p` drew one or more cards by one draw instruction (OP-05 wave G3). */
  drawn?: (d: Draft, p: PlayerId) => void;
  /** A card went from active to rested (M6b wave 3, G24). */
  rested?: (
    d: Draft,
    id: InstanceId,
    reason: 'effect' | 'cost' | 'rule',
    by: PlayerId | undefined,
    source: InstanceId | undefined,
  ) => void;
  /** A Character or Stage left the field; `card` is its new object (G29). */
  removed?: (
    d: Draft,
    info: { card: InstanceId; owner: PlayerId; to: Zone; cause: Cause; lki: Lki; ko?: boolean },
  ) => void;
  /** `n` DON!! cards were given to `target`, a Leader or Character (OP-02 wave G1). */
  donGiven?: (d: Draft, target: InstanceId, n: number) => void;
} = {};

const FIELD: ReadonlySet<Zone> = new Set(['leader', 'characters', 'stage']);
/** Zones some player cannot see: a card moving in gets a fresh projection key (ARCHITECTURE §2.7). */
const HIDDEN: ReadonlySet<Zone> = new Set(['deck', 'hand', 'life']);

/** Last-known information captured when a card leaves the field (ARCHITECTURE §2.2). */
export interface Lki {
  card: string;
  owner: PlayerId;
  power: number | null;
  basePower: number | null;
  cost: number | null;
  types: string[];
  don: number;
  rested: boolean;
  cause: Cause;
  /** Its keywords on the field, granted ones included and none while negated (official Q&A, EB05-010). */
  keywords: readonly string[];
  /** Its effects were negated when it left (CR 8-2): it "has" no [Trigger] or timing. */
  negated: boolean;
}

/** What a card on the field was just before it leaves: the last-known information (CR 8-1-3). */
export function lastKnown(d: Draft, id: InstanceId, cause: Cause): Lki {
  const c = d.card(id);
  const dv = deriveLive(d.s, id);
  return {
    card: c.card,
    owner: c.owner,
    power: dv.power,
    basePower: dv.basePower,
    cost: dv.cost,
    types: d.s.defs[c.card]!.types,
    don: c.don,
    rested: c.rested,
    cause,
    keywords: dv.keywords,
    negated: dv.negated,
  };
}

function zoneArray(ps: PlayerState, z: Zone): InstanceId[] | null {
  switch (z) {
    case 'deck':
      return ps.deck;
    case 'hand':
      return ps.hand;
    case 'life':
      return ps.life;
    case 'characters':
      return ps.characters;
    case 'stage':
      return ps.stage;
    case 'trash':
      return ps.trash;
    default:
      return null;
  }
}

export interface MoveOptions {
  /** Ordered zones: 'top' (default for deck, life, trash) or 'bottom' (default for hand, field). */
  position?: 'top' | 'bottom';
  /** With 'bottom': leave this many cards of the deck below it (placed earlier, same effect). */
  above?: number;
  /** With 'top': leave this many cards of the deck above it (placed earlier, same effect). */
  under?: number;
  faceUp?: boolean;
  /** Why the card leaves the field; required when it does. */
  cause?: Cause;
  /** It leaves the field by a K.O. (a K.O. paid as a cost is a K.O. by effects, owner 2026-12-21). */
  ko?: boolean;
  /** The card was revealed (a search, a [Trigger] reveal). */
  revealed?: boolean;
  /** Extra fields for the CardMoved event. */
  extra?: Record<string, unknown>;
}

/**
 * Move one card between zones. Leaving the Character or Stage area makes a new object with a fresh
 * id (CR 3-1-6): modifiers on it fall away, its given DON!! go to the cost area rested (CR 6-5-5-4),
 * and the `renames` list and the event carry old id → new id plus a last-known snapshot.
 */
export function moveCard(d: Draft, id: InstanceId, to: Zone, opts: MoveOptions = {}): InstanceId {
  const c = d.card(id);
  const from = c.zone;
  const wasFaceUp = c.faceUp;
  // ST-10-14 wave G1 (ST13-003): a face-up Life card that would go to its owner's hand goes to the
  // bottom of their deck instead, face-down; it was public, so both players know where it is.
  if (from === 'life' && to === 'hand' && wasFaceUp && faceUpLifeToDeckBottom(d.s, c.owner)) {
    const nid = moveCard(d, id, 'deck', {
      position: 'bottom',
      extra: { ...opts.extra, instead: 'hand' },
    });
    markKnown(d, nid, ['p1', 'p2']);
    return nid;
  }
  if (from === 'leader')
    throw new Error('A Leader cannot be moved out of the Leader area (CR 3-6-3).');
  if (to === 'leader') throw new Error('Nothing moves into the Leader area during a game.');
  const owner = c.owner;
  const ps = d.pl(owner);
  // Remove from the source.
  if (from === 'resolving') {
    d.s.resolving = d.s.resolving.filter((x) => x !== id);
  } else {
    const arr = zoneArray(ps, from)!;
    const i = arr.indexOf(id);
    if (i < 0) throw new Error(`Card ${id} is not in ${owner}.${from}`);
    arr.splice(i, 1);
  }

  let lki: Lki | undefined;
  const leavesField = FIELD.has(from);
  if (leavesField) {
    lki = lastKnown(d, id, opts.cause ?? { kind: 'rule', by: owner });
    if (c.don > 0) {
      ps.donRested += c.don;
      d.emit({ type: 'DonReturned', player: owner, count: c.don, to: 'costRested', from: id });
    }
    dropModifiers(d, id);
  }

  const oldKey = c.key;
  forget(d, id);
  const nid = leavesField ? d.rekey(id) : id;

  const w = d.wcard(nid);
  w.zone = to;
  w.rested = false;
  w.don = 0;
  w.played = -1;
  w.faceUp = to === 'trash' || to === 'resolving' || FIELD.has(to) ? true : (opts.faceUp ?? false);
  if (HIDDEN.has(to) && !w.faceUp) w.key = d.newKey();

  if (to === 'resolving') {
    d.s.resolving = [...d.s.resolving, nid];
  } else {
    const arr = zoneArray(ps, to)!;
    const pos =
      opts.position ?? (to === 'deck' || to === 'life' || to === 'trash' ? 'top' : 'bottom');
    if (pos === 'top') arr.splice(Math.min(arr.length, opts.under ?? 0), 0, nid);
    else if (opts.above) arr.splice(Math.max(0, arr.length - opts.above), 0, nid);
    else arr.push(nid);
  }

  const e: GameEvent = {
    type: 'CardMoved',
    card: c.card,
    owner,
    from,
    to,
    instance: id,
    newInstance: nid,
    wasFaceUp,
    faceUp: w.faceUp,
    // By field: the old key for `instance`, the new one for `newInstance` (M2-03).
    keys: { instance: oldKey, newInstance: w.key },
  };
  // The event carries the values a reader of the log uses; keywords and negation are for filters.
  if (lki) {
    const { keywords: _k, negated: _n, ...shown } = lki;
    e.lki = shown;
  }
  if (opts.cause) e.cause = opts.cause;
  if (opts.revealed) e.revealed = true;
  if (opts.extra) Object.assign(e, opts.extra);
  d.emit(e);
  if (from === 'deck') touchDeck(d, owner);
  if (from === 'life') hooks.lifeRemoved?.(d, owner, to);
  if (lki)
    hooks.removed?.(d, {
      card: nid,
      owner,
      to,
      cause: lki.cause,
      lki,
      ...(opts.ko ? { ko: true } : {}),
    });
  return nid;
}

/** A moved card is no longer known to anyone in its new place (ARCHITECTURE §2.7). */
function forget(d: Draft, id: InstanceId): void {
  const k = d.s.known;
  if (!k.p1.includes(id) && !k.p2.includes(id)) return;
  d.s.known = { p1: k.p1.filter((x) => x !== id), p2: k.p2.filter((x) => x !== id) };
}

/** These players now know these hidden cards where they are (a reveal, a look put back). */
export function markKnown(d: Draft, ids: InstanceId | InstanceId[], players: PlayerId[]): void {
  const list = Array.isArray(ids) ? ids : [ids];
  const k = { ...d.s.known };
  for (const p of players) k[p] = [...k[p].filter((x) => !list.includes(x)), ...list];
  d.s.known = k;
}

/** Every way a card leaves the field goes through here (E-D3), with its cause. */
export function leaveField(
  d: Draft,
  id: InstanceId,
  dest: 'trash' | 'hand' | 'deck' | 'life',
  cause: Cause,
  opts: Omit<MoveOptions, 'cause'> = {},
): InstanceId {
  const z = d.card(id).zone;
  if (!FIELD.has(z)) throw new Error(`leaveField: ${id} is not on the field`);
  return moveCard(d, id, dest, { ...opts, cause });
}

/** Modifiers on a card that left fall away (CR 3-1-6), and so do those lasting while it stays. */
function dropModifiers(d: Draft, id: InstanceId): void {
  const gone = (m: Modifier): boolean =>
    m.target === id || (m.duration.kind === 'whileSource' && m.duration.source === id);
  if (!d.s.mods.some(gone)) return;
  d.s.mods = d.s.mods.filter((m) => !gone(m));
}

// ---------------------------------------------------------------------------------------------
// Deck, hand and Life
// ---------------------------------------------------------------------------------------------

/** Draw `n` cards one at a time (CR 4-5-3). Each card is checked for deck-out (CR 9-1-2). */
export function draw(d: Draft, p: PlayerId, n: number): void {
  let drew = 0;
  for (let i = 0; i < n && !d.s.result; i++) {
    const deck = d.ro(p).deck;
    if (deck.length === 0) {
      // Drawing from an empty deck: the player has 0 cards in their deck (CR 1-2-1-1-2).
      touchDeck(d, p);
      break;
    }
    moveCard(d, deck[0]!, 'hand', { extra: { reason: 'draw' } });
    drew++;
  }
  // One event per draw instruction (OP-05 wave G3): "when you draw a card".
  if (drew > 0 && !d.s.result) hooks.drawn?.(d, p);
}

/** Shuffle a deck (CR 3-2-4). Every card in it gets a fresh projection key. */
export function shuffleDeck(d: Draft, p: PlayerId): void {
  const ps = d.pl(p);
  const [order, rng] = gameShuffle(ps.deck, d.s.rng);
  d.setRng(rng);
  ps.deck = order;
  for (const id of order) d.wcard(id).key = d.newKey();
  // Shuffling ends every player's knowledge of that deck (ARCHITECTURE §2.7).
  const k = d.s.known;
  if (k.p1.length || k.p2.length)
    d.s.known = {
      p1: k.p1.filter((x) => !order.includes(x)),
      p2: k.p2.filter((x) => !order.includes(x)),
    };
  d.emit({ type: 'Shuffled', player: p, zone: 'deck' });
}

/**
 * A Life card looked at goes back to the top or the bottom of its owner's Life (G64, rules-digest
 * 108). It never leaves the Life area, so nothing is removed and it keeps its face state and handle;
 * what the other player is told is only the end it went to.
 */
export function placeLife(d: Draft, owner: PlayerId, id: InstanceId, end: 'top' | 'bottom'): void {
  const life = d.pl(owner).life;
  const i = life.indexOf(id);
  if (i < 0) throw new Error(`Card ${id} is not in ${owner}'s Life`);
  life.splice(i, 1);
  if (end === 'top') life.unshift(id);
  else life.push(id);
  d.emit({ type: 'LifeCardPlaced', player: owner, position: end });
}

/** Put the whole Life area back in this order, top first (G64: "in any order"). */
export function orderLife(d: Draft, owner: PlayerId, ids: InstanceId[]): void {
  d.pl(owner).life = ids.slice();
  d.emit({ type: 'LifeReordered', player: owner, count: ids.length });
}

/** Move the top Life card to its owner's hand without damage (no [Trigger], QA-GR). */
export function lifeToHand(d: Draft, p: PlayerId, n: number): number {
  let moved = 0;
  for (let i = 0; i < n; i++) {
    const top = d.ro(p).life[0];
    if (top === undefined) break;
    moveCard(d, top, 'hand', { extra: { reason: 'life' } });
    moved++;
  }
  return moved;
}

// ---------------------------------------------------------------------------------------------
// Card state
// ---------------------------------------------------------------------------------------------

/**
 * Rest a card. Resting a rested card is not performed (CR 1-3-2-1); returns whether it was. A
 * card that "cannot be rested" is not rested by anything (rules-digest 57); one that cannot be
 * rested "by your opponent's effects" is spared only when `by`, the player whose effect rests it,
 * is its owner's opponent (M6b G2).
 */
export function rest(
  d: Draft,
  id: InstanceId,
  reason?: 'effect' | 'cost',
  by?: PlayerId,
  source?: InstanceId,
): boolean {
  if (d.card(id).rested) return false;
  if (restBlocked(deriveLive(d.s, id), d.card(id).owner, reason ?? 'rule', by)) return false;
  d.wcard(id).rested = true;
  const e: GameEvent = { type: 'Rested', instance: id, card: d.card(id).card };
  if (reason) e.reason = reason;
  d.emit(e);
  // "When this Character becomes rested" (G24): the cause and the acting card are known here.
  hooks.rested?.(d, id, reason ?? 'rule', by, source);
  return true;
}

export function setActive(d: Draft, id: InstanceId): boolean {
  if (!d.card(id).rested) return false;
  d.wcard(id).rested = false;
  d.emit({ type: 'SetActive', instance: id, card: d.card(id).card });
  return true;
}

// ---------------------------------------------------------------------------------------------
// DON!!
// ---------------------------------------------------------------------------------------------

/** DON!! Phase: place up to `n` from the DON!! deck, active (CR 6-4-1..6-4-3, 3-9-3). */
export function placeDon(d: Draft, p: PlayerId, n: number): number {
  const ps = d.pl(p);
  const k = Math.min(n, ps.donDeck);
  if (k <= 0) return 0;
  ps.donDeck -= k;
  ps.donActive += k;
  d.emit({ type: 'DonPlaced', player: p, count: k });
  return k;
}

/** Give 1 active cost-area DON!! to a Leader or Character (CR 6-5-5-1). */
export function giveDon(d: Draft, p: PlayerId, target: InstanceId): void {
  const ps = d.pl(p);
  if (ps.donActive < 1) throw new Error('No active DON!! to give');
  ps.donActive -= 1;
  d.wcard(target).don += 1;
  d.emit({ type: 'DonGiven', player: p, target, card: d.card(target).card, count: 1 });
  hooks.donGiven?.(d, target, 1);
}

/** Rest `n` active DON!! in the cost area to pay a cost (CR 2-7-2, 8-3-1-5). */
export function payDon(d: Draft, p: PlayerId, n: number): void {
  if (n <= 0) return;
  const ps = d.pl(p);
  if (ps.donActive < n) throw new Error('Not enough active DON!!');
  ps.donActive -= n;
  ps.donRested += n;
  d.emit({ type: 'DonRested', player: p, count: n });
}

/** Refresh 6-2-3: every DON!! given to the player's cards returns to the cost area rested. */
export function returnGivenDon(d: Draft, p: PlayerId): void {
  const ps = d.ro(p);
  for (const id of [ps.leader, ...ps.characters]) {
    const n = d.card(id).don;
    if (n > 0) {
      d.wcard(id).don = 0;
      d.pl(p).donRested += n;
      d.emit({ type: 'DonReturned', player: p, count: n, to: 'costRested', from: id });
    }
  }
}

/** Refresh 6-2-4: the player's rested Leader, Characters, Stage and cost-area DON!! become active. */
export function untapAll(d: Draft, p: PlayerId): void {
  const ps = d.ro(p);
  for (const id of [ps.leader, ...ps.characters, ...ps.stage]) {
    // "Will not become active in your next Refresh Phase" (OP13-040, EB02-021), and the permanent
    // "do not become active in your and your opponent's Refresh Phases" (OP-05 wave G2, OP05-040),
    // read now: the derived view holds both.
    // Only a `skipRefresh` modifier makes `noRefresh`: without one possible, skip the full view.
    if (mayCarry(d.s, id, 'skipRefresh') && deriveLive(d.s, id).noRefresh) continue;
    if (d.card(id).rested) d.wcard(id).rested = false;
  }
  if (ps.donRested > 0) {
    const w = d.pl(p);
    // "Will not become active in your next Refresh Phase" for rested DON!! (G48, OP10-033): DON!!
    // are interchangeable, so that many of them simply stay rested.
    const held = d.s.mods
      .filter((m) => m.kind === 'skipRefreshDon' && m.target === ps.leader)
      .reduce((n, m) => n + m.amount, 0);
    const stay = Math.min(held, w.donRested);
    w.donActive += w.donRested - stay;
    w.donRested = stay;
  }
  d.emit({ type: 'Refreshed', player: p });
}

// ---------------------------------------------------------------------------------------------
// Modifiers
// ---------------------------------------------------------------------------------------------

export function addModifier(d: Draft, m: Omit<Modifier, 'id'>): Modifier {
  const mod: Modifier = { ...m, id: d.s.nextMod };
  d.s.nextMod += 1;
  d.mods().push(mod);
  const e: GameEvent = {
    type: mod.kind === 'power' ? 'PowerModified' : 'ModifierAdded',
    kind: mod.kind,
    target: mod.target,
    amount: mod.amount,
    duration: mod.duration.kind,
    card: d.card(mod.target).card,
  };
  if (mod.keyword) e.keyword = mod.keyword;
  if (mod.scope) e.scope = mod.scope;
  if (mod.source !== null) e.byEffect = true;
  d.emit(e);
  return mod;
}

/**
 * End every modifier matching `pred`: the turn player's first, then the non-turn player's
 * (CR 6-6-1-2, 6-6-1-3, 7-1-5-3/4).
 */
export function expireModifiers(d: Draft, pred: (m: Modifier) => boolean, step: string): void {
  if (!d.s.mods.some(pred)) return;
  const ending = d.s.mods.filter(pred);
  d.s.mods = d.s.mods.filter((m) => !pred(m));
  for (const p of [d.s.active, other(d.s.active)]) {
    for (const m of ending) {
      if (m.controller !== p) continue;
      d.emit({
        type: 'ModifierExpired',
        kind: m.kind,
        target: m.target,
        amount: m.amount,
        duration: m.duration.kind,
        step,
      });
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Rule processing (CR 9)
// ---------------------------------------------------------------------------------------------

function touchDeck(d: Draft, p: PlayerId): void {
  if (d.ro(p).deck.length === 0) d.deckTouched.add(p);
}

/** Leader damaged with 0 Life (CR 1-2-1-1-1). */
export function markDamagedAtZero(d: Draft, p: PlayerId): void {
  d.damagedAtZero.add(p);
}

/**
 * Rule processing: every player meeting a defeat condition now loses (CR 9-2-1). Two losers at one
 * check is `bothLost`. A deck counts as empty for defeat once an operation has touched it, so a
 * scenario may start with an empty deck and loses at its first draw (CR 1-2-1-1-2, 9-1-2).
 */
export function ruleProcessing(d: Draft): void {
  if (d.s.result) return;
  const dt = d.deckTouched;
  const dz = d.damagedAtZero;
  // 0 cards in the deck is a defeat condition checked at every rule processing (CR 1-2-1-1-2,
  // 9-2-1-2); OP15-022's rule only holds it back while the Leader keeps it. A player whose loss is
  // due this turn, deck still at 0, whose Leader is now negated loses at once (owner, 2026-12-21).
  const dueNow = d.s.deckOutDue;
  if (dueNow)
    for (const p of [d.s.active, other(d.s.active)])
      if (dueNow[p] === d.s.turn && d.ro(p).deck.length === 0 && !deckOutAtEndOfTurn(d, p))
        dt.add(p);
  if (!dt.size && !dz.size) return;
  const losers: { p: PlayerId; reason: string }[] = [];
  for (const p of [d.s.active, other(d.s.active)]) {
    if (dz.has(p)) losers.push({ p, reason: 'damage at 0 Life' });
    else if (dt.has(p) && d.ro(p).deck.length === 0) losers.push({ p, reason: 'deck out' });
  }
  dt.clear();
  dz.clear();
  // "You do not lose when your deck has 0 cards. You lose at the end of the turn in which your deck
  // becomes 0 cards" (held wave G3, OP15-022): a deck-out of a player whose Leader has the rule, not
  // negated now (QA-OP10 OP10-098), becomes a loss due at the end of this turn (`endPass`). The rule
  // is read live: negated while the deck is at 0, the player loses now; the due loss stands once set,
  // a refilled deck or a later negation included (owner, 2026-12-21, walk-through OP-15.1).
  for (const l of losers.slice()) {
    if (l.reason !== 'deck out') continue;
    if (!deckOutAtEndOfTurn(d, l.p)) continue;
    losers.splice(losers.indexOf(l), 1);
    if (d.s.deckOutDue?.[l.p] !== d.s.turn) d.s.deckOutDue = { ...d.s.deckOutDue, [l.p]: d.s.turn };
  }
  if (losers.length === 0) return;
  // "When your deck is reduced to 0, you win the game instead of losing, according to the rules"
  // (OP-03 wave G2, OP03-040): a deck-out of a player whose Leader has the rule, not negated
  // (QA-OP09 Q28, Q33, Q37), is a win instead; the other player's defeat at the same check is then
  // moot (audit R23). Both: a draw.
  const winners = losers.filter((l) => l.reason === 'deck out' && deckOutWins(d, l.p));
  if (winners.length === 1) {
    endGame(d, { winner: winners[0]!.p, reason: 'deck out (rule)' });
    return;
  }
  if (winners.length === 2) {
    endGame(d, { draw: 'bothLost' });
    return;
  }
  if (losers.length === 2) {
    endGame(d, { draw: 'bothLost' });
  } else {
    const l = losers[0]!;
    endGame(d, { winner: other(l.p), reason: l.reason });
  }
}

function deckOutAtEndOfTurn(d: Draft, p: PlayerId): boolean {
  const leader = d.ro(p).leader;
  const c = d.s.cards[leader];
  return !!c && d.s.defs[c.card]!.deckOutAtEndOfTurn === true && !isNegated(d.s, leader);
}

/**
 * The end of the turn (held wave G3, OP15-022): every player whose deck-out was delayed to the end
 * of this turn loses now, whatever their deck holds (QA-OP15 Brook); two at once is `bothLost`. The
 * reason is its own, so the end screen can name the card rather than CR 9-2-1-2 (review m6b-held H2).
 */
export function deckOutAtTurnEnd(d: Draft): void {
  const due = d.s.deckOutDue;
  if (!due || d.s.result) return;
  const losers = [d.s.active, other(d.s.active)].filter((p) => due[p] === d.s.turn);
  if (losers.length === 2) endGame(d, { draw: 'bothLost' });
  else if (losers.length === 1)
    endGame(d, { winner: other(losers[0]!), reason: 'deck out at end of turn' });
}

function deckOutWins(d: Draft, p: PlayerId): boolean {
  const leader = d.ro(p).leader;
  const c = d.s.cards[leader];
  return !!c && d.s.defs[c.card]!.deckOutWins === true && !isNegated(d.s, leader);
}

export function endGame(d: Draft, result: NonNullable<Draft['s']['result']>): void {
  if (d.s.result) return;
  d.s.result = result;
  d.s.decision = null;
  d.emit({ type: 'GameEnded', result });
}
