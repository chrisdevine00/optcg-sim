/**
 * The per-turn history some cards read (M6b wave 3, G26): "an opponent's Character has been K.O.'d
 * during this turn", "you have activated an Event with a base cost of 3 or more during this turn".
 *
 * It is kept only when a card in the game reads it, found once per set of card definitions from the
 * scripts themselves. A game with no such card carries no history at all, so its state, hash and
 * recorded replays are exactly what they were before. The record names a turn and counts as empty
 * on any other turn, so nothing has to clear it when the turn passes.
 */
import type { InstanceId, PlayerId } from './api.ts';
import type { Draft } from './draft.ts';
import { isServerGame } from './rng.ts';
import type { History, State } from './state.ts';

const HISTORY_KEYS = [
  'koedThisTurn',
  'eventsActivatedThisTurn',
  'handTrashedThisTurn',
  'battledThisTurn',
];
const BATTLE_KEYS = ['battledThisTurn'];

const memo = new WeakMap<object, boolean>();
const battledMemo = new WeakMap<object, boolean>();

/** What `defReads` found, by a definition's abilities (they never change) and the keys asked about. */
const defMemo = new WeakMap<object, Map<readonly string[], boolean>>();

function defReads(def: State['defs'][string], keys: readonly string[]): boolean {
  if (def.abilities.length === 0) return false;
  let found = defMemo.get(def.abilities);
  if (!found) defMemo.set(def.abilities, (found = new Map()));
  let reads = found.get(keys);
  if (reads === undefined) {
    const text = JSON.stringify(def.abilities);
    reads = keys.some((k) => text.includes(`"${k}"`));
    found.set(keys, reads);
  }
  return reads;
}

/** Does any card definition in `s.defs` mention one of `keys` (memoised per set of definitions)? */
function anyDefReads(s: State, cache: WeakMap<object, boolean>, keys: readonly string[]): boolean {
  let v = cache.get(s.defs);
  if (v === undefined) {
    v = Object.values(s.defs).some((def) => defReads(def, keys));
    cache.set(s.defs, v);
  }
  return v;
}

/** Does any card definition in this game read the per-turn history? */
export function tracksHistory(s: State): boolean {
  return anyDefReads(s, memo, HISTORY_KEYS);
}

/**
 * Does any card definition in this game read `battledThisTurn` (OP12-020)? The battled list is kept
 * only then (review m6b-held H1): a game whose only history readers are older cards (OP15-002,
 * ST33-004, OP16-100) keeps the history, state and hash it had before the list existed, so its
 * saved records still replay under the same ENGINE_VERSION.
 */
export function tracksBattles(s: State): boolean {
  return anyDefReads(s, battledMemo, BATTLE_KEYS);
}

/**
 * The history a player of a server game is shown. That there is one at all says that a card in one of
 * the two decks reads it, so a player gets it (and its battles) only if such a card is among `known`,
 * the cards they know to be in the game. Every other game keeps it whole for the AI, as before.
 */
export function historyFor(s: State, known: readonly InstanceId[]): History | undefined {
  if (!s.hist || !isServerGame(s)) return s.hist;
  const defs = [...new Set(known.map((id) => s.cards[id]!.card))].map((card) => s.defs[card]!);
  if (!defs.some((def) => defReads(def, HISTORY_KEYS))) return undefined;
  if (!s.hist.battled || defs.some((def) => defReads(def, BATTLE_KEYS))) return s.hist;
  const { battled: _, ...rest } = s.hist;
  return rest;
}

/** This turn's history (empty on a turn it has no record of). */
export function historyOf(s: State): History {
  return s.hist && s.hist.turn === s.turn
    ? s.hist
    : { turn: s.turn, koed: { p1: 0, p2: 0 }, events: [] };
}

/** A Character of `owner` was K.O.'d (it happened: a replaced K.O. is not recorded). */
export function recordKo(d: Draft, owner: PlayerId): void {
  if (!tracksHistory(d.s)) return;
  const h = historyOf(d.s);
  d.s.hist = { ...h, koed: { ...h.koed, [owner]: h.koed[owner] + 1 } };
}

/** `by` activated an Event whose printed cost is `baseCost`. */
export function recordEvent(d: Draft, by: PlayerId, baseCost: number | null): void {
  if (!tracksHistory(d.s)) return;
  const h = historyOf(d.s);
  d.s.hist = { ...h, events: [...h.events, { by, baseCost }] };
}

/** `n` cards of `owner`'s hand were trashed by an effect (or a cost, part of the effect) (G69). */
export function recordHandTrashed(d: Draft, owner: PlayerId, n: number): void {
  if (n <= 0 || !tracksHistory(d.s)) return;
  const h = historyOf(d.s);
  const was = h.handTrashed ?? { p1: 0, p2: 0 };
  d.s.hist = { ...h, handTrashed: { ...was, [owner]: was[owner] + n } };
}

/**
 * A battle reached its Damage Step with `a` and `b` as its two cards (held wave G1, OP12-020: "if
 * this Leader battles your opponent's Character during this turn"). Each card is recorded when the
 * other is a Character (QA-OP12 Q23: a blocking Leader is a Leader battle; Q25: a battle that ended
 * before the Damage Step is none). The two cards of a battle are never of the same player.
 */
export function recordBattle(d: Draft, a: InstanceId, b: InstanceId): void {
  if (!tracksBattles(d.s)) return;
  const add = [
    ...(d.s.cards[b]?.zone === 'characters' ? [a] : []),
    ...(d.s.cards[a]?.zone === 'characters' ? [b] : []),
  ];
  if (add.length === 0) return;
  const h = historyOf(d.s);
  const was = h.battled ?? [];
  d.s.hist = { ...h, battled: [...was, ...add.filter((id) => !was.includes(id))] };
}
