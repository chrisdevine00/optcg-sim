/**
 * Derived values (ARCHITECTURE §2.5): live power, cost and keywords. Never stored; memoized per
 * state object and per card, so repeated queries on one state (legal actions, projection, the AI's
 * evaluation) compute each card once.
 *
 * Layers (rulings D-3, CR 4-9-2, 8-1-3-3-5): (1) highest set-base value; (2) permanent effects,
 * turn player's first; (3) continuous modifiers from resolved effects; (4) keyword grants; then
 * given DON!! (+1000 each on the owner's turn only, CR 6-5-5-2).
 *
 * Permanent effects (`kind: 'permanent'`, effects/layers.ts) are never stored: they are computed
 * here in stages, so a permanent effect's condition can read another card's cost, base power or
 * power without a cycle. A stage reads the values of the stages before it (M4b wave 1,
 * docs/research/m4b-runtime-audit.md §2):
 *   1 cost, 2 base power, 3 power, 4 keyword grants, 5 restrictions, 6 cost of cards in hand.
 * Stage 6 holds only the cost effects whose source is in hand: their conditions see the fully
 * derived power (OP15-013, OP15-102), and nothing reads a stage above its own, so no cycle.
 * A game whose cards have no such permanent skips all of it.
 */
import type { Continuous, Cost, Filter } from '@optcg/cards';
import type { InstanceId } from './api.ts';
import { computePerms, permanentMayMake } from './effects/layers.ts';
import { allHold, holds, pool, type Ctx } from './effects/eval.ts';
import type { ModKind, Modifier, State } from './state.ts';

/** A "cannot be K.O.'d" that stops only K.O.s by a source matching `by` (G46). */
export interface KoGuard {
  scope: NonNullable<Modifier['scope']>;
  by: Filter;
}

export interface Derived {
  power: number | null;
  basePower: number | null;
  cost: number | null;
  keywords: string[];
  cannotBeKOd: boolean;
  /** An effect says it cannot attack (OP17-054, OP17-065). */
  cannotAttack: boolean;
  /** Its effects are negated (CR 8-2): abilities and printed keyword effects do nothing. */
  negated: boolean;
  /** "Cannot be removed from the field by your opponent's effects" (OP15-118). */
  removalProof: boolean;
  /** "Your opponent cannot activate [Blocker]" when it attacks (ST21-003, OP07-057). */
  noBlocker: boolean;
  /**
   * Scoped "cannot be K.O.'d" protections (M6b G6), as `KO_*` bits: by effects of either player,
   * by the opponent's effects only, in battle only. `cannotBeKOd` stays the unscoped one.
   */
  koShield: number;
  /** The scoped protections with a source filter (G46): empty for nearly every card. */
  koBy: readonly KoGuard[];
  /** "Cannot be rested" (rules-digest 57, G2): attack, block, rest costs and every rest effect. */
  cannotBeRested: boolean;
  /** "Cannot be rested by your opponent's effects" (G2): only an opponent's effect is stopped. */
  cannotBeRestedByOpp: boolean;
  /** This card cannot activate [Blocker] (G10). */
  cannotBlock: boolean;
  /** This card can also attack active Characters (G32). */
  attackActive: boolean;
  /** This card does not become active in a Refresh Phase (OP13-040's timed form, OP-05 wave G2). */
  noRefresh: boolean;
  /** This card cannot attack a card matching one of these (G47); empty for nearly every card. */
  cannotAttackTarget: readonly Filter[];
  /** Its attributes: the printed ones, and any a timed effect gave it (G59). */
  attributes: readonly string[];
  /** "This card in your hand cannot be played by effects" (G63). */
  noEffectPlay: boolean;
  /**
   * The `attackCost` modifiers on it (OP-08 wave G1), by id: each attack costs their abilities'
   * costs. Empty for nearly every card.
   */
  attackCosts: readonly number[];
}

/** `Derived.koShield` bits. */
export const KO_EFFECT = 1;
export const KO_OPPONENT_EFFECT = 2;
export const KO_BATTLE = 4;

/**
 * Does the card's protection stop this K.O.? An unscoped `cannotBeKOd` stops every cause (RL-14).
 * A cost counts as an effect (RL-16, rules-digest 112); "by your opponent's effects" needs the
 * K.O.'s source to be the opponent of the card's owner (OP04-079: not your own effects).
 */
export function koProtected(
  dv: Derived,
  cause: { kind: 'battle' | 'effect' | 'rule' | 'cost'; by: string },
  owner: string,
  /** Does the K.O.'s source card match this filter? Absent: the source is not known (G46). */
  source?: (by: Filter) => boolean,
): boolean {
  if (dv.cannotBeKOd) return true;
  // A protection with a source filter stops only the K.O.s it covers whose source matches (G46).
  for (const g of dv.koBy) {
    const covers =
      g.scope === 'battle'
        ? cause.kind === 'battle'
        : g.scope === 'effect'
          ? cause.kind !== 'battle'
          : cause.kind !== 'battle' && cause.by !== owner;
    if (covers && source?.(g.by)) return true;
  }
  if (cause.kind === 'battle') return (dv.koShield & KO_BATTLE) !== 0;
  if (dv.koShield & KO_EFFECT) return true;
  return (dv.koShield & KO_OPPONENT_EFFECT) !== 0 && cause.by !== owner;
}

/** Does the card's restriction stop this rest? `by` is the player whose effect rests it, if any. */
export function restBlocked(
  dv: Derived,
  owner: string,
  reason: 'effect' | 'cost' | 'rule',
  by?: string,
): boolean {
  if (dv.cannotBeRested) return true;
  return dv.cannotBeRestedByOpp && reason === 'effect' && by !== undefined && by !== owner;
}

/**
 * Can this card not pay a rest cost of `payer`'s? Your own card pays as a cost; an opponent's
 * Character (a replacement's payload, OP-07 wave G3) is rested by the payer's effect, so "cannot be
 * rested by your opponent's effects" stops it too (QA-OP07 Q33).
 */
export function restCostBlocked(dv: Derived, owner: string, payer: string): boolean {
  return owner === payer ? restBlocked(dv, owner, 'cost') : restBlocked(dv, owner, 'effect', payer);
}

/**
 * Can this field card not pay a move cost of `payer`'s (OP-06 wave G1)? An opponent's card moved as
 * a cost is moved by the payer's effect (a cost is part of the effect, RL-16), so "cannot be
 * removed from the field by your opponent's effects" keeps it from being chosen; your own card pays.
 */
export function moveCostBlocked(dv: Derived, owner: string, payer: string): boolean {
  return owner !== payer && dv.removalProof;
}

/** Per-computation memo of the staged permanent layers (see the header). */
export interface LayerMemo {
  perms: Map<number, Map<InstanceId, Modifier[]>>;
  derived: Map<number, Map<InstanceId, Derived>>;
  /** The cards a permanent `negate` names (G66), once read for this memo. */
  neg?: ReadonlySet<InstanceId>;
}
export const newMemo = (): LayerMemo => ({ perms: new Map(), derived: new Map() });
export const LAST_STAGE = 6;

/** Does any card of this game carry a permanent effect the layers must compute? */
const layeredDefs = new WeakMap<object, boolean>();
export function layered(s: State): boolean {
  let v = layeredDefs.get(s.defs);
  if (v === undefined) {
    v = Object.values(s.defs).some((d) =>
      d.abilities.some(
        (a) =>
          a.kind === 'permanent' &&
          a.apply.some(
            (c) =>
              !('counter' in c) &&
              !('lockAttackTarget' in c) &&
              !('playRested' in c) &&
              !('faceUpLifeToDeckBottom' in c) &&
              !('playCost' in c),
          ),
      ),
    );
    layeredDefs.set(s.defs, v);
  }
  return v;
}

const cache = new WeakMap<State, LayerMemo>();
const modIndex = new WeakMap<Modifier[], Map<InstanceId, Modifier[]>>();

const ON_FIELD = new Set(['leader', 'characters', 'stage']);

function modsFor(s: State, id: InstanceId): Modifier[] | undefined {
  if (s.mods.length === 0) return undefined;
  let idx = modIndex.get(s.mods);
  if (!idx) {
    idx = new Map();
    for (const m of s.mods) {
      const list = idx.get(m.target);
      if (list) list.push(m);
      else idx.set(m.target, [m]);
    }
    modIndex.set(s.mods, idx);
  }
  // The index is shared by states with the same modifier list; whether a modifier is active
  // depends on the state, so filter here.
  return idx.get(id)?.filter((m) => active(s, m));
}

/** A `whileSource` modifier lasts only while its source stays on the field. */
function active(s: State, m: Modifier): boolean {
  if (m.duration.kind !== 'whileSource') return true;
  const src = s.cards[m.duration.source];
  return src !== undefined && ON_FIELD.has(src.zone);
}

/**
 * States still being written by a `Draft`. `derive` never memoizes these: a value cached mid-step
 * would go stale when a later operation in the same step changes the card.
 */
export const drafting = new WeakSet<object>();

/** Memoized for finished (immutable) states; live for a state that is still being written. */
export function derive(s: State, id: InstanceId): Derived {
  if (drafting.has(s)) return deriveLive(s, id);
  let memo = cache.get(s);
  if (!memo) {
    memo = newMemo();
    cache.set(s, memo);
  }
  return deriveAt(s, id, LAST_STAGE, memo);
}

/**
 * What an attack by this card costs its controller (OP-08 wave G1): the costs of every
 * `attackCost` modifier on it, in the order they were made. Empty for nearly every card.
 */
export function attackCostOf(s: State, id: InstanceId): Cost[] {
  const ids = derive(s, id).attackCosts;
  if (ids.length === 0) return [];
  const out: Cost[] = [];
  for (const mid of ids) {
    const ab = s.mods.find((m) => m.id === mid)?.ab;
    if (ab && ab.kind === 'activate') out.push(...(ab.cost ?? []));
  }
  return out;
}

/** Uncached: for a state that is still being written inside `reduce`. */
export function deriveLive(s: State, id: InstanceId): Derived {
  return deriveAt(s, id, LAST_STAGE, newMemo(), true);
}

/**
 * The fast paths below skip or share live derivations when the result cannot differ. Off (tests
 * only, `internals.setFastPaths`), every caller computes the full live view as it did before them;
 * engine/test/property/fast-paths.test.ts plays games both ways and compares every state.
 */
let fastPaths = true;
export function setFastPaths(on: boolean): void {
  fastPaths = on;
}

/**
 * Could a modifier of `kind` be on this card now? `compute` reads a kind only from the card's
 * modifiers: the stored ones (`s.mods`), the G66 negation (`negate` only) and the permanent layers.
 * False only when no stored modifier of that kind names the card and no permanent of this game can
 * make one (`permanentMayMake`, from the definitions, true when unsure).
 */
export function mayCarry(s: State, id: InstanceId, kind: ModKind): boolean {
  if (!fastPaths) return true;
  return s.mods.some((m) => m.kind === kind && m.target === id) || permanentMayMake(s, kind);
}

/**
 * Live reads of one draft between which nothing is written: they share one memo, so the permanent
 * layers are computed once for all of them. Without fast paths, each read is a fresh `deriveLive`.
 */
export function liveReader(s: State): (id: InstanceId) => Derived {
  if (!fastPaths) return (id) => deriveLive(s, id);
  const memo = newMemo();
  return (id) => deriveAt(s, id, LAST_STAGE, memo, true);
}

/**
 * The card's values using the permanent layers of stages `1..upto` only (0: modifiers alone).
 * `live`: the state is a draft, so the modifier index is not used.
 */
export function deriveAt(
  s: State,
  id: InstanceId,
  upto: number,
  memo: LayerMemo,
  live = drafting.has(s),
): Derived {
  let per = memo.derived.get(upto);
  if (!per) {
    per = new Map();
    memo.derived.set(upto, per);
  }
  const hit = per.get(id);
  if (hit) return hit;
  let mods = live ? s.mods.filter((m) => m.target === id && active(s, m)) : modsFor(s, id);
  // A card a permanent `negate` names (G66) is negated at every stage, before any other effect.
  if (negating(s) && negationOf(s, memo, live).has(id))
    mods = mods ? [...mods, negateMod(id)] : [negateMod(id)];
  if (upto > 0 && layered(s)) {
    for (let k = 1; k <= upto; k++) {
      const extra = permsAt(s, k, memo, live).get(id);
      if (extra) mods = mods ? [...mods, ...extra] : extra;
    }
  }
  const d = compute(s, id, mods);
  per.set(id, d);
  return d;
}

function permsAt(s: State, stage: number, memo: LayerMemo, live: boolean) {
  let m = memo.perms.get(stage);
  if (!m) {
    m = computePerms(s, stage, memo, live);
    memo.perms.set(stage, m);
  }
  return m;
}

/** Does any card of this game carry a permanent that negates other cards (G66)? */
const negatingDefs = new WeakMap<object, boolean>();
function negating(s: State): boolean {
  let v = negatingDefs.get(s.defs);
  if (v === undefined) {
    v = Object.values(s.defs).some((d) =>
      d.abilities.some((a) => a.kind === 'permanent' && a.apply.some(applyNegates)),
    );
    negatingDefs.set(s.defs, v);
  }
  return v;
}
const applyNegates = (c: Continuous): boolean =>
  'negate' in c || ('tiers' in c && c.tiers.some((t) => t.apply.some(applyNegates)));

const negateMod = (target: InstanceId): Modifier => ({
  id: -1,
  kind: 'negate',
  target,
  amount: 0,
  duration: { kind: 'whileSource', source: target },
  controller: 'p1',
  source: null,
});

/**
 * The cards a permanent `negate` names (G66), read once per memo. It is the first stage: a source
 * negated by a stored modifier (a timed `negate`) names nothing, and the filters it reads are
 * printed values, so nothing below it is needed. Two sources that negate each other both do
 * (the question is a cycle, which the layers cannot answer); a source never negates itself.
 */
function negationOf(s: State, memo: LayerMemo, live: boolean): ReadonlySet<InstanceId> {
  if (memo.neg) return memo.neg;
  // A scratch memo for the reading: its own negation set is empty, so no read can recurse here.
  const scratch = newMemo();
  scratch.neg = NO_CARDS;
  memo.neg = NO_CARDS;
  const out = new Set<InstanceId>();
  for (const p of ['p1', 'p2'] as const) {
    const ps = s.players[p];
    for (const src of [ps.leader, ...ps.characters, ...ps.stage]) {
      const def = s.defs[s.cards[src]!.card]!;
      for (const ab of def.abilities) {
        if (ab.kind !== 'permanent' || (ab.zone ?? 'field') !== 'field') continue;
        if (!ab.apply.some(applyNegates)) continue;
        if (deriveAt(s, src, 0, scratch, live).negated) break;
        const c: Ctx = { s, you: p, self: src, live, lay: { upto: 0, memo: scratch } };
        if (!allHold(c, ab.conditions)) continue;
        const walk = (aps: readonly Continuous[]): void => {
          for (const ap of aps) {
            if ('negate' in ap) {
              for (const id of pool(c, ap.negate.target)) if (id !== src) out.add(id);
            } else if ('tiers' in ap) for (const t of ap.tiers) if (holds(c, t.when)) walk(t.apply);
          }
        };
        walk(ab.apply);
      }
    }
  }
  memo.neg = out;
  return out;
}
const NO_CARDS: ReadonlySet<InstanceId> = new Set();

const finishedNeg = new WeakMap<State, ReadonlySet<InstanceId>>();

/** Is the card negated by a modifier (CR 8-2) or by a permanent `negate` (G66)? */
export function isNegated(s: State, id: InstanceId): boolean {
  if (s.mods.some((m) => m.kind === 'negate' && m.target === id && active(s, m))) return true;
  if (!negating(s)) return false;
  if (drafting.has(s)) return negationOf(s, newMemo(), true).has(id);
  let set = finishedNeg.get(s);
  if (!set) {
    set = negationOf(s, newMemo(), false);
    finishedNeg.set(s, set);
  }
  return set.has(id);
}

const NO_KO_BY: readonly KoGuard[] = [];
const NO_FILTERS: readonly Filter[] = [];
const NO_IDS: readonly number[] = [];

function compute(s: State, id: InstanceId, mods: Modifier[] | undefined): Derived {
  const c = s.cards[id];
  if (!c) throw new Error(`Unknown card instance ${id}`);
  const def = s.defs[c.card]!;

  let basePower = def.power;
  let power: number | null = null;
  let cost = def.cost;
  let keywords = def.keywords;
  let cannotBeKOd = false;
  let cannotAttack = false;
  let negated = false;
  let removalProof = false;
  let noBlocker = false;
  let koShield = 0;
  let koBy: KoGuard[] | null = null;
  let cannotBeRested = false;
  let cannotBeRestedByOpp = false;
  let cannotBlock = false;
  let attackActive = false;
  let noRefresh = false;
  let noTarget: Filter[] | null = null;
  let attributes: readonly string[] = def.attributes;
  let noEffectPlay = false;
  let attackCosts: number[] | null = null;
  if (mods && mods.length > 0) {
    let extra = 0;
    let costDelta = 0;
    let grants: string[] | null = null;
    let setBase: number | null = null;
    let setCost: number | null = null;
    for (const m of mods) {
      switch (m.kind) {
        case 'basePower':
          // Several base settings: the highest applies (CR 4-9-2-1), replacing the printed value.
          if (setBase === null || m.amount > setBase) setBase = m.amount;
          break;
        case 'power':
          extra += m.amount;
          break;
        case 'cost':
          costDelta += m.amount;
          break;
        case 'baseCost':
          // "Set the cost of ... to N" (OP-03 wave G3): the latest set replaces the printed cost;
          // every cost change still applies over it (QA-OP03 Q37).
          setCost = m.amount;
          break;
        case 'grant':
          if (m.keyword && !grants?.includes(m.keyword)) (grants ??= []).push(m.keyword);
          break;
        case 'cannotBeKOd':
          if (m.by && m.scope) (koBy ??= []).push({ scope: m.scope, by: m.by });
          else if (m.scope === 'effect') koShield |= KO_EFFECT;
          else if (m.scope === 'opponentEffect') koShield |= KO_OPPONENT_EFFECT;
          else if (m.scope === 'battle') koShield |= KO_BATTLE;
          else cannotBeKOd = true;
          break;
        case 'cannotAttackTarget':
          if (m.filter) (noTarget ??= []).push(m.filter);
          break;
        case 'cannotBeRested':
          if (m.scope === 'opponentEffect') cannotBeRestedByOpp = true;
          else cannotBeRested = true;
          break;
        case 'cannotBlock':
          cannotBlock = true;
          break;
        case 'attackActive':
          attackActive = true;
          break;
        case 'skipRefresh':
          noRefresh = true;
          break;
        case 'grantAttribute':
          if (m.attribute && !attributes.includes(m.attribute))
            attributes = [...attributes, m.attribute];
          break;
        case 'cannotPlayByEffect':
          noEffectPlay = true;
          break;
        case 'cannotAttack':
          cannotAttack = true;
          break;
        case 'attackCost':
          (attackCosts ??= []).push(m.id);
          break;
        case 'negate':
          negated = true;
          break;
        case 'cannotBeRemoved':
          removalProof = true;
          break;
        case 'noBlocker':
          noBlocker = true;
          break;
      }
    }
    // Negation removes printed keyword effects (CR 10-1 keyword effects, 8-2-1-1); keywords
    // granted by effects stay (CR 8-2-4).
    if (negated) keywords = [];
    if (basePower !== null && setBase !== null) basePower = setBase;
    if (basePower !== null) power = basePower + extra;
    // Negative intermediate costs carry through the calculation; the result floors at 0 (CR 1-3-6-2).
    if (cost !== null && setCost !== null) cost = setCost;
    if (cost !== null) cost = Math.max(0, cost + costDelta);
    if (grants) {
      const printed = keywords;
      keywords = [...printed, ...grants.filter((k) => !printed.includes(k))];
    }
  } else {
    power = basePower;
  }
  if (power !== null && c.don > 0 && c.owner === s.active && ON_FIELD.has(c.zone)) {
    power += 1000 * c.don;
  }
  return {
    power,
    basePower,
    cost,
    keywords,
    cannotBeKOd,
    cannotAttack,
    negated,
    removalProof,
    noBlocker,
    koShield,
    koBy: koBy ?? NO_KO_BY,
    cannotBeRested,
    cannotBeRestedByOpp,
    cannotBlock,
    attackActive,
    noRefresh,
    cannotAttackTarget: noTarget ?? NO_FILTERS,
    attributes,
    noEffectPlay,
    attackCosts: attackCosts ?? NO_IDS,
  };
}

export const powerOf = (s: State, id: InstanceId): number | null => derive(s, id).power;
export const hasKeyword = (s: State, id: InstanceId, k: string): boolean =>
  derive(s, id).keywords.includes(k);
