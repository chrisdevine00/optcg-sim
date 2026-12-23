/**
 * Reading a script against a state: selectors and filters (effect-dsl.md §4.4), numbers and
 * conditions (§4.3), cost payability (§4.5, E-D6) and the permanent effects the runtime implements
 * (§4.9: Counter values in hand, attack-target locks). Pure functions of the state.
 */
import type {
  Cmp,
  Condition,
  Continuous,
  Cost,
  Filter,
  Num,
  Selector,
  Zone as SZone,
} from '@optcg/cards';
import type { DonClass, InstanceId, PlayerId } from '../api.ts';
import type { Ability } from '../abilities.ts';
import {
  derive,
  deriveAt,
  deriveLive,
  isNegated,
  LAST_STAGE,
  newMemo,
  restBlocked,
  restCostBlocked,
  type Derived,
  type LayerMemo,
} from '../derive.ts';
import { historyOf } from '../history.ts';
import { other, turnsOf, type Def, type Ev, type State } from '../state.ts';

export interface Ctx {
  s: State;
  /** Controller of the ability ("you"). */
  you: PlayerId;
  /** Source instance ("this card"). */
  self: InstanceId;
  /** Bound selections. */
  b?: Record<string, InstanceId[]> | undefined;
  /** Accepted `may` labels. */
  did?: string[] | undefined;
  /** Numeric bindings, by name (DON!! rested "this way"). */
  n?: Record<string, number> | undefined;
  /** What the triggering event told the ability: a K.O.'s cause, a count of cards (M6b wave 3). */
  ev?: Ev | undefined;
  /** The card a `power` or `cost` amount is being read for, one target at a time (G34). */
  target?: InstanceId | undefined;
  /** The state is a draft being written: derive without the memo. */
  live?: boolean;
  /**
   * Last-known information of a card that has left the field (a K.O.'d or removed Character): its
   * power, base power and cost as they were on the field, read instead of the printed values it
   * has in the trash now (official Q&A, OP14-053 Vista with OP13-002 Ace).
   */
  lki?: {
    id: InstanceId;
    power: number | null;
    basePower: number | null;
    cost: number | null;
    /** Its keywords and negation as they were on the field (absent: read the card now). */
    keywords?: readonly string[];
    negated?: boolean;
  };
  /**
   * Set while a permanent effect's own conditions and targets are read (effects/layers.ts): values
   * come from the layers below `upto`, so a layer never reads itself.
   */
  lay?: { upto: number; memo: LayerMemo };
}

/**
 * A layer memo shared by the cards one read-only evaluation (`pool`, `matches`, `num`, `holds`)
 * looks at on a draft. `deriveLive` computes without a cache because a draft changes between
 * operations, but nothing is written while a selector or condition is being read, so every card
 * it reads can share one computation of the permanent layers (perf: M4b, DECISIONS 2026-11-16).
 */
let scope: { s: State; memo: LayerMemo } | null = null;

/** Run a read-only evaluation of `c`; draft reads inside it share one layer memo. */
function scoped<T>(c: Ctx, f: () => T): T {
  if (!c.live || c.lay || scope) return f();
  scope = { s: c.s, memo: newMemo() };
  try {
    return f();
  } finally {
    scope = null;
  }
}

export const dvOf = (c: Ctx, id: InstanceId): Derived =>
  c.lay
    ? deriveAt(c.s, id, c.lay.upto, c.lay.memo, c.live)
    : c.live
      ? scope && scope.s === c.s
        ? deriveAt(c.s, id, LAST_STAGE, scope.memo, true)
        : deriveLive(c.s, id)
      : derive(c.s, id);

const ownersOf = (c: Ctx, owner: Selector['owner']): PlayerId[] =>
  owner === 'you' ? [c.you] : owner === 'opponent' ? [other(c.you)] : [c.you, other(c.you)];

export const rel = (c: Ctx, p: 'you' | 'opponent'): PlayerId =>
  p === 'you' ? c.you : other(c.you);

function zoneIds(c: Ctx, p: PlayerId, z: SZone): InstanceId[] {
  const ps = c.s.players[p];
  switch (z) {
    case 'leader':
      return [ps.leader];
    case 'characters':
      return ps.characters;
    case 'stage':
      return ps.stage;
    case 'field':
      return [ps.leader, ...ps.characters, ...ps.stage];
    case 'hand':
      return ps.hand;
    case 'trash':
      return ps.trash;
    case 'deckTop':
      return ps.deck.slice(0, 1);
    // A search of the whole deck (OP-18 wave G7). `zonesPool` sorts the ids, so the pool never
    // carries the deck's order.
    case 'deck':
      return ps.deck;
    // Only a `play` of the card a reveal showed reads it (G53): the validator allows no other use.
    case 'lifeTop':
      return ps.life.slice(0, 1);
    case 'self': {
      const card = c.s.cards[c.self];
      return card && card.owner === p ? [c.self] : [];
    }
    default:
      return [];
  }
}

/** Every instance a selector's zones and filter admit, in canonical order (zone, then id). */
export function pool(c: Ctx, sel: Selector): InstanceId[] {
  return scoped(c, () => poolOf(c, sel));
}

function poolOf(c: Ctx, sel: Selector): InstanceId[] {
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  // "That Character" (D9): only the card the event is about, while it is still there and passes.
  if (sel.lki === 'subject') {
    const subject = c.ev?.subject;
    if (subject === undefined) return [];
    return zonesPool(c, sel, zones).filter((id) => id === subject);
  }
  return zonesPool(c, sel, zones);
}

function zonesPool(c: Ctx, sel: Selector, zones: readonly SZone[]): InstanceId[] {
  const out: InstanceId[] = [];
  for (const p of ownersOf(c, sel.owner)) {
    for (const z of zones) {
      const ids = zoneIds(c, p, z);
      const ok = sel.filter ? ids.filter((id) => matches(c, id, sel.filter!)) : ids;
      out.push(...(z === 'deckTop' ? ok : ok.slice().sort()));
    }
  }
  return out;
}

/** Is a selector's pool drawn from a zone hidden from the other player (a secret area)? */
export function hiddenPool(sel: Selector): boolean {
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  // The top card an earlier `reveal` showed to both players is no secret: a pool that is only that
  // bound card (a `ref` filter over the top of the deck or Life, G53) is read in the open.
  if (zones.every((z) => z === 'deckTop' || z === 'lifeTop') && readsRef(sel.filter)) return false;
  return zones.some((z) => z === 'hand' || z === 'deckTop' || z === 'deck');
}

/** Does the filter name a bound card (top level, or inside `all`)? */
function readsRef(f: Filter | undefined): boolean {
  if (!f) return false;
  if ('ref' in f) return true;
  return 'all' in f && f.all.some(readsRef);
}

function cmp(c: Ctx, v: number | null, k: Cmp): boolean {
  if (v === null) return false;
  if ('lte' in k) return v <= num(c, k.lte);
  if ('gte' in k) return v >= num(c, k.gte);
  return v === num(c, k.eq);
}

export function matches(c: Ctx, id: InstanceId, f: Filter): boolean {
  return scoped(c, () => matchesOf(c, id, f));
}

function matchesOf(c: Ctx, id: InstanceId, f: Filter): boolean {
  const card = c.s.cards[id];
  if (!card) return false;
  const def = c.s.defs[card.card]!;
  if ('category' in f) return f.category.includes(def.category);
  const lk = c.lki && c.lki.id === id ? c.lki : undefined;
  if ('cost' in f) return cmp(c, lk ? lk.cost : dvOf(c, id).cost, f.cost);
  if ('baseCost' in f) return cmp(c, def.cost, f.baseCost);
  if ('power' in f) return cmp(c, lk ? lk.power : dvOf(c, id).power, f.power);
  if ('basePower' in f) return cmp(c, lk ? lk.basePower : dvOf(c, id).basePower, f.basePower);
  if ('hasCounter' in f) return (def.counter ?? 0) > 0 === f.hasCounter;
  // "Treated as a card with all card names, types, and attributes" (the event Leader): every
  // check of this card's name, type or attribute holds, whatever it asks for.
  if (
    def.allIdentities &&
    ('type' in f || 'typeIncludes' in f || 'name' in f || 'nameIncludes' in f || 'attribute' in f)
  )
    return true;
  if ('type' in f) return def.types.includes(f.type);
  if ('typeIncludes' in f) return def.types.some((t) => t.includes(f.typeIncludes));
  if ('name' in f) return def.name === f.name || (def.alsoNamed?.includes(f.name) ?? false);
  if ('nameIncludes' in f)
    return (
      def.name.includes(f.nameIncludes) ||
      (def.alsoNamed?.some((n) => n.includes(f.nameIncludes)) ?? false)
    );
  if ('color' in f) return def.colors.includes(f.color);
  // A timed grant (G59) adds an attribute; with no modifier in the game the printed list is read.
  if ('attribute' in f)
    return (c.s.mods.length === 0 ? def.attributes : dvOf(c, id).attributes).includes(f.attribute);
  if ('multicolor' in f) return def.colors.length > 1;
  // A Character whose effects are negated is not treated as having a [Trigger] or a timing
  // (official Q&A: OP09-115, OP17-105/112/116, EB03-001, PRB01-001).
  if ('hasTrigger' in f) return (def.hasTrigger && !negatedNow(c, id, lk)) === f.hasTrigger;
  // Printed text (G49): a card with no script yet reads the same as one with.
  if ('hasBaseEffect' in f) return (def.baseEffect ?? def.abilities.length > 0) === f.hasBaseEffect;
  if ('hasTiming' in f) return printsTiming(def, f.hasTiming) && !negatedNow(c, id, lk);
  // A card that left the field is read as it was there (EB05-010: a negated [Blocker] is gone, a
  // granted one stays).
  if ('keyword' in f) return (lk?.keywords ?? dvOf(c, id).keywords).includes(f.keyword);
  if ('state' in f) return card.rested === (f.state === 'rested');
  if ('isSelf' in f) return (id === c.self) === f.isSelf;
  if ('playedThisTurn' in f) return card.played === c.s.turn;
  if ('donGiven' in f) return cmp(c, card.don, f.donGiven);
  if ('ref' in f) return (c.b?.[f.ref] ?? []).includes(id);
  if ('sameNameAs' in f) {
    // The card name, or a name the rules also give it (EB04-038), shared with a bound card (G54).
    const names = (d: Def): string[] => [d.name, ...(d.alsoNamed ?? [])];
    const mine = names(def);
    return (c.b?.[f.sameNameAs] ?? []).some((bid) => {
      const bc = c.s.cards[bid];
      return !!bc && names(c.s.defs[bc.card]!).some((n) => mine.includes(n));
    });
  }
  if ('sameColorsAs' in f) {
    // The printed color set of a bound card, as a whole (owner, 2026-12-21), followed if it moved
    // this step.
    return (c.b?.[f.sameColorsAs] ?? []).some((bid) => {
      let now = bid;
      for (const [o, n] of c.s.renames) if (o === now) now = n;
      const bc = c.s.cards[now];
      if (!bc) return false;
      const theirs = c.s.defs[bc.card]!.colors;
      return (
        theirs.length === def.colors.length &&
        theirs.every((k) => def.colors.includes(k)) &&
        def.colors.every((k) => theirs.includes(k))
      );
    });
  }
  if ('all' in f) return f.all.every((g) => matches(c, id, g));
  if ('any' in f) return f.any.some((g) => matches(c, id, g));
  if ('not' in f) return !matches(c, id, f.not);
  return false;
}

/** Are the card's effects negated now, or were they when it left the field (its last-known info)? */
function negatedNow(c: Ctx, id: InstanceId, lk: Ctx['lki']): boolean {
  if (lk?.negated !== undefined) return lk.negated;
  const z = c.s.cards[id]!.zone;
  if (z !== 'characters' && z !== 'leader' && z !== 'stage') return false;
  return dvOf(c, id).negated;
}

/** Does the card print this timing? From its text; a hand-built test card reads its abilities. */
function printsTiming(def: Def, t: string): boolean {
  if (def.printed) return def.printed.includes(t);
  return def.abilities.some(
    (a) =>
      (a.kind === 'auto' && (a.when as unknown[]).includes(t)) ||
      (a.kind === 'activate' && ([] as unknown[]).concat(a.when).includes(t)),
  );
}

export function donOnField(s: State, p: PlayerId, state?: 'active' | 'rested'): number {
  const ps = s.players[p];
  if (state === 'active') return ps.donActive;
  if (state === 'rested') return ps.donRested;
  return ps.donActive + ps.donRested + givenDon(s, p);
}

export function givenDon(s: State, p: PlayerId): number {
  const ps = s.players[p];
  let n = s.cards[ps.leader]!.don;
  for (const id of ps.characters) n += s.cards[id]!.don;
  return n;
}

export function num(c: Ctx, n: Num): number {
  return scoped(c, () => numOf(c, n));
}

function numOf(c: Ctx, n: Num): number {
  if (typeof n === 'number') return n;
  const s = c.s;
  if ('count' in n) {
    const ids = pool(c, n.count);
    if (!n.distinctNames) return ids.length;
    // The number of different card names (G15): a name counts once however many cards carry it.
    return new Set(ids.map((id) => s.defs[s.cards[id]!.card]!.name)).size;
  }
  if ('life' in n)
    return n.life === 'both'
      ? s.players.p1.life.length + s.players.p2.life.length
      : s.players[rel(c, n.life)].life.length;
  // Face-up Life cards (G41): public, as a face-up card is shown to both players.
  if ('lifeFaceUp' in n)
    return s.players[rel(c, n.lifeFaceUp)].life.filter((id) => s.cards[id]!.faceUp).length;
  if ('hand' in n) return s.players[rel(c, n.hand)].hand.length;
  if ('trash' in n) return s.players[rel(c, n.trash)].trash.length;
  if ('deck' in n) return s.players[rel(c, n.deck)].deck.length;
  if ('donOnField' in n) return donOnField(s, rel(c, n.donOnField), n.state);
  if ('donGiven' in n) return givenDon(s, rel(c, n.donGiven));
  if ('turnIndex' in n) {
    // The player's turn count: kept in state once an extra turn exists (OP-05 wave G6).
    return turnsOf(s, rel(c, n.turnIndex));
  }
  // The number a `chooseNumber` action bound (G44).
  if ('chosen' in n) return c.n?.[n.chosen] ?? 0;
  // How many cards a labelled `ko` or `move` really moved (owner, 2026-12-21), kept as `#label`.
  if ('didCount' in n) return c.n?.[`#${n.didCount}`] ?? 0;
  if ('refCount' in n)
    return c.n?.[n.refCount] ?? (c.b?.[n.refCount] ?? []).filter((id) => s.cards[id]).length;
  if ('refStat' in n) {
    const id = (c.b?.[n.refStat] ?? []).find((x) => s.cards[x]);
    if (!id) return 0;
    if (n.stat === 'donGiven') return s.cards[id]!.don;
    const dv = dvOf(c, id);
    return (n.stat === 'cost' ? dv.cost : n.stat === 'power' ? dv.power : dv.basePower) ?? 0;
  }
  if ('statOf' in n) {
    // A stat of the one card a zone names (G67): the Leader's base power, this card's cost, ...
    const id = pool(c, n.statOf)[0];
    if (id === undefined) return 0;
    const dv = dvOf(c, id);
    return (n.stat === 'cost' ? dv.cost : n.stat === 'power' ? dv.power : dv.basePower) ?? 0;
  }
  // The costs of every card the selector names, as they are now (G67).
  if ('totalCost' in n)
    return pool(c, n.totalCost).reduce((t, id) => t + (dvOf(c, id).cost ?? 0), 0);
  // The DON!! given to the card this amount is read for (G34); 0 outside a power or cost action.
  // The current power of the card this amount is read for (B4T-R1), floored at 0 (CR 4-12-2).
  if ('targetPower' in n)
    return c.target && s.cards[c.target] ? Math.max(0, dvOf(c, c.target).power ?? 0) : 0;
  if ('donGivenToTarget' in n) return (c.target && s.cards[c.target]?.don) || 0;
  // The attacking card's current power (OP-04 wave G3, OP04-069); 0 with no battle or once the
  // attacker has left the field (its id is gone, CR 3-1-6).
  if ('attackerPower' in n)
    return s.battle && s.cards[s.battle.attacker] ? (dvOf(c, s.battle.attacker).power ?? 0) : 0;
  if ('sum' in n) return n.sum.reduce((a: number, x) => a + num(c, x), 0);
  // "For every 5 cards in your trash" (G23): the whole number of times it fits.
  if ('div' in n) return Math.floor(num(c, n.div[0]) / n.div[1]);
  // The number of cards the triggering event moved (G22); 0 for an ability that has no such event.
  if ('eventCount' in n) return c.ev?.n ?? 0;
  return num(c, n.mul[0]) * n.mul[1];
}

export function holds(c: Ctx, k: Condition): boolean {
  return scoped(c, () => holdsOf(c, k));
}

function holdsOf(c: Ctx, k: Condition): boolean {
  const s = c.s;
  if ('yourTurn' in k) return s.active === c.you;
  if ('opponentsTurn' in k) return s.active !== c.you;
  if ('donGiven' in k) {
    // `[DON!! xN] [On K.O.]`: the card is in the trash by the time it resolves, where its DON!! have
    // gone back to the cost area, so it reads what it had when it left the field (OP14-051).
    const had = c.ev?.don;
    return (had !== undefined ? had : (s.cards[c.self]?.don ?? 0)) >= k.donGiven;
  }
  if ('cmp' in k) {
    const [a, op, b] = k.cmp;
    const x = num(c, a);
    const y = num(c, b);
    return op === '<='
      ? x <= y
      : op === '>='
        ? x >= y
        : op === '<'
          ? x < y
          : op === '>'
            ? x > y
            : x === y;
  }
  if ('exists' in k) return pool(c, k.exists).length > 0;
  if ('none' in k) return pool(c, k.none).length === 0;
  if ('leader' in k) return matches(c, s.players[c.you].leader, k.leader);
  if ('self' in k) return matches(c, c.self, k.self);
  if ('ref' in k) return (c.b?.[k.ref] ?? []).some((id) => matches(c, id, k.matches));
  if ('did' in k) return (c.did ?? []).includes(k.did);
  if ('koCause' in k) {
    // The K.O. that triggered this ability (G28): its cause, read for the K.O.'d card's controller.
    const cause = c.ev?.cause;
    if (!cause) return false;
    // A K.O. paid as a cost is a K.O. by effects (owner, 2026-12-21: OP08-029 Pekoms).
    const byEffect = cause.kind === 'effect' || cause.kind === 'cost';
    if (k.koCause === 'opponentEffect') return byEffect && cause.by !== c.you;
    return byEffect;
  }
  if ('koedThisTurn' in k) return historyOf(s).koed[rel(c, k.koedThisTurn)] > 0;
  if ('attackerIs' in k) return !!s.battle && matches(c, s.battle.attacker, k.attackerIs);
  // Held wave G1 (OP12-020): this card battled an opponent's Character earlier this turn.
  if ('battledThisTurn' in k) return (historyOf(s).battled ?? []).includes(c.self);
  if ('handTrashedThisTurn' in k)
    return (historyOf(s).handTrashed?.[rel(c, k.handTrashedThisTurn)] ?? 0) > 0;
  if ('eventsActivatedThisTurn' in k) {
    const by = rel(c, k.eventsActivatedThisTurn);
    const bc = k.baseCost;
    return historyOf(s).events.some((e) => e.by === by && (!bc || cmp(c, e.baseCost, bc)));
  }
  if ('all' in k) return k.all.every((x) => holds(c, x));
  if ('any' in k) return k.any.some((x) => holds(c, x));
  return !holds(c, k.not);
}

export const allHold = (c: Ctx, ks: readonly Condition[] | undefined): boolean =>
  !ks || ks.every((k) => holds(c, k));

// ---------------------------------------------------------------------------------------------
// Costs (CR 8-3-1, effect-dsl §4.5, E-D6)
// ---------------------------------------------------------------------------------------------

/**
 * The ends of your Life cards a face-turning cost can use (G68): `ends` is the end (or the ends)
 * whose card is in the face state the cost needs (face-down to turn up, face-up to turn down).
 * Only the public face state is read, never a card.
 */
export function lifeFaceEnds(
  s: State,
  p: PlayerId,
  from: 'top' | 'bottom' | 'topOrBottom',
  wantFaceUp: boolean,
): ('top' | 'bottom')[] {
  const life = s.players[p].life;
  if (life.length === 0) return [];
  const ok = (id: InstanceId): boolean => s.cards[id]!.faceUp === wantFaceUp;
  const out: ('top' | 'bottom')[] = [];
  if (from !== 'bottom' && ok(life[0]!)) out.push('top');
  if (from !== 'top' && ok(life[life.length - 1]!)) out.push('bottom');
  // One Life card is both ends: there is nothing to choose.
  if (life.length === 1 && out.length === 2) out.pop();
  return out;
}

/** Is a face-turning cost payable? A number turns the top N, all in the needed state (G8). */
function lifeFaceCost(
  s: State,
  p: PlayerId,
  spec: number | { n: 1; from: 'top' | 'bottom' | 'topOrBottom' | 'any' },
  needFaceUp: boolean,
): boolean {
  // Any card in the needed state, wherever it is (ST-10-14 wave G4).
  if (typeof spec !== 'number') {
    const from = spec.from;
    if (from === 'any') return s.players[p].life.some((id) => s.cards[id]!.faceUp === needFaceUp);
    return lifeFaceEnds(s, p, from, needFaceUp).length > 0;
  }
  const top = s.players[p].life.slice(0, spec);
  return top.length >= spec && top.every((id) => s.cards[id]!.faceUp === needFaceUp);
}

export interface PayOptions {
  /** A play cost paid first from active cost-area DON!! (an Event's own cost, CR 2-7-3). */
  playCost?: number;
  /** A card that is no longer in hand by the time the costs are paid (the Event itself). */
  exclude?: InstanceId;
}

/** Can every element of `costs` be paid together (CR 8-3-1-3)? */
export function payable(c: Ctx, costs: readonly Cost[] | undefined, o: PayOptions = {}): boolean {
  const s = c.s;
  const ps = s.players[c.you];
  const play = o.playCost ?? 0;
  if (play > ps.donActive) return false;
  if (!costs || costs.length === 0) return true;
  // "A or B" (G19): payable when the costs are payable with some alternative.
  const alt = costs.findIndex((k) => 'oneOf' in k);
  if (alt >= 0) {
    const k = costs[alt] as Extract<Cost, { oneOf: unknown }>;
    const rest = costs.filter((_, i) => i !== alt);
    return k.oneOf.some((a) => payable(c, [...rest, ...a], o));
  }
  let returns = 0;
  let activeReturns = 0;
  let rests = 0;
  let lifeNeeds = 0;
  let millNeeds = 0;
  const restNeeds: { sel: Selector; n: number }[] = [];
  const handNeeds: { sel: Selector; n: number }[] = [];
  for (const k of costs) {
    if ('donMinus' in k) returns += k.donMinus;
    else if ('returnDon' in k) {
      // The object form returns active cost-area DON!! only (G9).
      // `{ atLeast: n }` (G42) needs n, the least the player may return.
      if (typeof k.returnDon === 'number') returns += k.returnDon;
      else if ('atLeast' in k.returnDon) returns += k.returnDon.atLeast;
      else {
        returns += k.returnDon.n;
        activeReturns += k.returnDon.n;
      }
    } else if ('returnGivenDon' in k) {
      // "Return 2 total of your currently given DON!! cards to your cost area rested" (G70).
      if (givenDon(s, c.you) < k.returnGivenDon) return false;
    } else if ('giveDon' in k) {
      if ('from' in k.giveDon && k.giveDon.from === 'opponent') {
        // The opponent's rested DON!! go to the opponent's cards (G20): nothing of yours is spent.
        if (s.players[other(c.you)].donRested < k.giveDon.n) return false;
      } else {
        // Active cost-area DON!! go to a card (G7): they leave the cost area like a rested one.
        rests += k.giveDon.n;
      }
      if (pool(c, k.giveDon.to).length < 1) return false;
    } else if ('ko' in k) {
      // A protected Character may still be chosen; the K.O. then fails and the effect with it
      // (RL-16), so the pool is not narrowed here.
      const n = k.ko.pick && 'exactly' in k.ko.pick ? k.ko.pick.exactly : 1;
      if (pool(c, k.ko).length < n) return false;
    } else if ('restDon' in k) rests += k.restDon === 'any' ? 0 : k.restDon;
    else if ('trash' in k || 'reveal' in k) {
      const sel = 'trash' in k ? k.trash : k.reveal;
      const n = sel.pick && 'exactly' in sel.pick ? sel.pick.exactly : 1;
      if (!hiddenPool(sel) && 'trash' in k) {
        // Your own Characters or Stage (G1): enough of them match.
        if (pool(c, sel).length < n) return false;
      } else handNeeds.push({ sel, n });
    } else if ('power' in k) {
      // "Give your active Leader -5000 power" (G62): the Leader must match (be active).
      if (pool(c, k.power.target).length < 1) return false;
    } else if ('lifeToHand' in k) {
      // "You cannot add Life cards to your hand using your own effects" covers the cost (G60).
      if (cannotLifeToHandByEffect(s, c.you)) return false;
      // 'all' needs at least one Life card: with none the cost cannot be paid (official Q&A,
      // OP18-020 and OP18-117; was payable with none, M6b-Q97).
      lifeNeeds += k.lifeToHand.n === 'all' ? 1 : k.lifeToHand.n;
    } else if ('trashLife' in k)
      // 'all' and the top-or-bottom form (ST-10-14 wave G3) need at least one Life card.
      lifeNeeds += typeof k.trashLife === 'number' ? k.trashLife : 1;
    else if ('turnLifeFaceUp' in k) {
      // The top Life card is turned: it must be there and face-down (an end, G68).
      if (!lifeFaceCost(s, c.you, k.turnLifeFaceUp, false)) return false;
    } else if ('turnLifeFaceDown' in k) {
      // The mirror: the Life cards must be there and face-up (G8, G68).
      if (!lifeFaceCost(s, c.you, k.turnLifeFaceDown, true)) return false;
    } else if ('mill' in k) millNeeds += k.mill;
    else if ('rest' in k)
      restNeeds.push({
        sel: k.rest,
        n: k.rest.pick && 'exactly' in k.rest.pick ? k.rest.pick.exactly : 1,
      });
    else if ('move' in k) {
      const n = k.move.pick && 'exactly' in k.move.pick ? k.move.pick.exactly : 1;
      // A cost is not an effect (owner, 2026-12-21): "cannot be removed by your opponent's
      // effects" does not keep an opponent's card from paying a move to its owner's deck or Life.
      if (pool(c, k.move).length < n) return false;
      // "Place this Character or Stage at the bottom of the deck" (G52): it must be on the field.
      const zs = Array.isArray(k.move.from) ? k.move.from : [k.move.from];
      if (zs.includes('self')) {
        const me = s.cards[c.self];
        if (!me || !['characters', 'stage'].includes(me.zone)) return false;
      }
    } else if ('restSelf' in k) {
      const me = s.cards[c.self];
      if (!me || me.rested || !['leader', 'characters', 'stage'].includes(me.zone)) return false;
      // A card that cannot be rested cannot pay "rest this Character" (rules-digest 57).
      if (restBlocked(dvOf(c, c.self), me.owner, 'cost')) return false;
    } else if ('trashSelf' in k) {
      const me = s.cards[c.self];
      if (!me || !['characters', 'stage'].includes(me.zone)) return false;
    } else return false; // not implemented: never payable
  }
  if (ps.life.length < lifeNeeds || ps.deck.length < millNeeds) return false;
  const active = ps.donActive - play;
  if (rests > active) return false;
  for (const { sel, n } of restNeeds) {
    // Only an active card can be rested (CR 1-3-2-1); DON!! in the cost area count when named.
    const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
    const cards = pool(c, { ...sel, from: zones.filter((z) => z !== 'donCostArea') }).filter(
      (id) => !s.cards[id]!.rested && !restCostBlocked(dvOf(c, id), s.cards[id]!.owner, c.you),
    );
    const don = zones.includes('donCostArea') ? Math.max(0, active - rests) : 0;
    if (cards.length + don < n) return false;
  }
  if (activeReturns > 0 && rests + activeReturns > active) return false;
  if (returns > donOnField(s, c.you) - rests) return false;
  // Hand costs: enough matching cards, other than the card being played.
  const used = new Set<InstanceId>();
  for (const { sel, n } of handNeeds) {
    const cands = pool(c, sel).filter((id) => id !== o.exclude && !used.has(id));
    if (cands.length < n) return false;
    for (const id of cands.slice(0, n)) used.add(id);
  }
  // Which DON!! a return takes can decide whether the costs after it can be paid (R1).
  return donReturnsFit(c, costs, active);
}

/** Does paying these costs depend on cards hidden from the opponent (a cost paid from hand)? */
export function costIsSecret(costs: readonly Cost[] | undefined): boolean {
  // A trash cost from your own Characters or Stage is paid from public cards (G1).
  return (costs ?? []).some(
    (k) =>
      ('trash' in k && hiddenPool(k.trash)) ||
      'reveal' in k ||
      // A move from the hand is secret only if it takes certain cards: any card will do for those
      // printed so far (OP01-011), and how many a hand holds is public.
      ('move' in k && k.move.filter !== undefined && hiddenPool(k.move)) ||
      ('oneOf' in k && k.oneOf.some((a) => costIsSecret(a))),
  );
}

/** These costs as the opponent sees them: any card of a hidden zone may be one that pays. */
export function openCosts(costs: readonly Cost[]): Cost[] {
  const open = (sel: Selector): Selector => {
    if (!hiddenPool(sel)) return sel;
    const { filter: _, ...rest } = sel;
    return rest;
  };
  return costs.map((k) => {
    if ('trash' in k) return { ...k, trash: open(k.trash) };
    if ('reveal' in k) return { ...k, reveal: open(k.reveal) };
    if ('move' in k) return { ...k, move: open(k.move) };
    return k;
  });
}

/** Active cost-area DON!! the costs after index `from` will still need to rest. */
export function reservedActive(costs: readonly Cost[], from: number): number {
  let n = 0;
  for (let i = from; i < costs.length; i++) {
    const k = costs[i]!;
    if ('restDon' in k && k.restDon !== 'any') n += k.restDon;
    // Later costs that need active DON!! of their own (G7, G9).
    else if ('giveDon' in k && !('from' in k.giveDon)) n += k.giveDon.n;
    else if ('returnDon' in k && typeof k.returnDon === 'object' && 'state' in k.returnDon)
      n += k.returnDon.n;
  }
  return n;
}

/**
 * The classes `p` may return DON!! from (E-D4), with how many each holds: active cost-area DON!!
 * less `reserve` (kept for later costs), then rested ones, then each given card in id order.
 * `activeOnly`: "return N of your active DON!!" (G9).
 */
export function donClasses(
  s: State,
  p: PlayerId,
  reserve: number,
  activeOnly = false,
): { classes: DonClass[]; counts: number[] } {
  const ps = s.players[p];
  const classes: DonClass[] = [];
  const counts: number[] = [];
  const add = (cl: DonClass, k: number) => {
    if (k > 0) {
      classes.push(cl);
      counts.push(k);
    }
  };
  add({ from: 'costActive' }, ps.donActive - reserve);
  if (!activeOnly) {
    add({ from: 'costRested' }, ps.donRested);
    for (const id of [ps.leader, ...ps.characters].slice().sort())
      add({ from: 'given', card: id }, s.cards[id]!.don);
  }
  return { classes, counts };
}

/** The state after `p` returns `v[i]` DON!! from each class `classes[i]` to the DON!! deck. */
function afterReturn(s: State, p: PlayerId, classes: readonly DonClass[], v: number[]): State {
  const ps = s.players[p];
  let active = ps.donActive;
  let rested = ps.donRested;
  let total = 0;
  const cards = { ...s.cards };
  classes.forEach((cl, i) => {
    const k = v[i]!;
    if (k === 0) return;
    total += k;
    if (cl.from === 'costActive') active -= k;
    else if (cl.from === 'costRested') rested -= k;
    else cards[cl.card] = { ...cards[cl.card]!, don: cards[cl.card]!.don - k };
  });
  return {
    ...s,
    cards,
    players: {
      ...s.players,
      [p]: { ...ps, donActive: active, donRested: rested, donDeck: ps.donDeck + total },
    },
  };
}

/**
 * The lookahead of E-D6 for a DON!! return paid before other costs of the same ability (review
 * m6b-P-rest R1, P-086: DON!! −3, then a Character with 3000 power or more): which DON!! go
 * changes the field the later costs read (a given DON!! adds power), so only the ways that leave
 * `later` payable may be picked. Returns the count vectors over `classes` (summing to `n`, at most
 * `counts[i]` each) that do, most cost-area DON!! first, stopping after `limit` of them; `all` is
 * whether every way does (then nothing needs narrowing).
 */
export function donReturnFits(
  c: Ctx,
  classes: readonly DonClass[],
  counts: readonly number[],
  n: number,
  later: readonly Cost[],
  limit = Infinity,
): { fits: number[][]; all: boolean } {
  const fits: number[][] = [];
  let all = true;
  const v = classes.map(() => 0);
  const rest = counts.map((_, i) => counts.slice(i).reduce((a, b) => a + b, 0));
  const walk = (i: number, left: number): boolean => {
    if (left === 0) {
      if (payable({ ...c, s: afterReturn(c.s, c.you, classes, v) }, later)) fits.push([...v]);
      else all = false;
      return fits.length < limit;
    }
    if (i >= classes.length || rest[i]! < left) return true;
    for (let k = Math.min(counts[i]!, left); k >= 0; k--) {
      v[i] = k;
      const go = walk(i + 1, left - k);
      v[i] = 0;
      if (!go) return false;
    }
    return true;
  };
  walk(0, n);
  return { fits, all };
}

/**
 * Can each DON!! return among `costs` be paid so that the costs after
 * it stay payable (E-D6, review m6b-P-rest R1)? `active` is the active cost-area DON!! left once a
 * play cost is paid. The costs before the return are not applied (no script has one there).
 */
function donReturnsFit(c: Ctx, costs: readonly Cost[], active: number): boolean {
  for (let i = 0; i < costs.length - 1; i++) {
    const k = costs[i]!;
    let n: number;
    if ('donMinus' in k) n = k.donMinus;
    else if ('returnDon' in k && typeof k.returnDon === 'number') n = k.returnDon;
    else if ('returnDon' in k && typeof k.returnDon === 'object' && 'atLeast' in k.returnDon)
      n = k.returnDon.atLeast;
    else continue;
    const ps = c.s.players[c.you];
    const s =
      active === ps.donActive
        ? c.s
        : { ...c.s, players: { ...c.s.players, [c.you]: { ...ps, donActive: active } } };
    const { classes, counts } = donClasses(s, c.you, reservedActive(costs, i + 1));
    if (donReturnFits({ ...c, s }, classes, counts, n, costs.slice(i + 1), 1).fits.length === 0)
      return false;
  }
  return true;
}

// ---------------------------------------------------------------------------------------------
// Permanent effects (§4.9) the runtime implements: Counter values in hand, attack-target locks
// ---------------------------------------------------------------------------------------------

function permanents(s: State, id: InstanceId): Extract<Ability, { kind: 'permanent' }>[] {
  const c = s.cards[id];
  if (!c) return [];
  const out: Extract<Ability, { kind: 'permanent' }>[] = [];
  for (const ab of s.defs[c.card]!.abilities) if (ab.kind === 'permanent') out.push(ab);
  return out;
}

const ON_FIELD = new Set(['leader', 'characters', 'stage']);

/** Field cards of `p` whose permanent effects are valid now (not negated, CR 8-2). */
function liveSources(s: State, p: PlayerId, _live: boolean): InstanceId[] {
  const ps = s.players[p];
  return [ps.leader, ...ps.characters, ...ps.stage].filter((id) => {
    const card = s.cards[id]!;
    if (!s.defs[card.card]!.abilities.some((a) => a.kind === 'permanent')) return false;
    return !isNegated(s, id);
  });
}

/**
 * A card's current Counter value. In hand, permanent effects may give one (OP17-063, OP17-118);
 * only the highest value applies (CR 2-10-4).
 */
export function counterOf(s: State, id: InstanceId, live = false): number | null {
  const card = s.cards[id];
  if (!card) return null;
  const def = s.defs[card.card]!;
  let best = def.counter && def.counter > 0 ? def.counter : null;
  // Effects give Counter values to cards in hand: Characters, and Stages since OP18-021 ("All Stage
  // cards in your hand have a +3000 Counter", OP-18 wave G1). Leaders and Events never have one.
  if (card.zone !== 'hand' || (def.category !== 'Character' && def.category !== 'Stage'))
    return best;
  const consider = (src: InstanceId, zone: 'hand' | 'field') => {
    for (const ab of permanents(s, src)) {
      if ((ab.zone ?? 'field') !== zone) continue;
      const c: Ctx = { s, you: s.cards[src]!.owner, self: src, live };
      if (!allHold(c, ab.conditions)) continue;
      for (const ap of ab.apply) {
        if (!('counter' in ap)) continue;
        if (ap.counter.onlyIfNone && (def.counter ?? 0) > 0) continue;
        if (!pool(c, ap.counter.target).includes(id)) continue;
        if (best === null || ap.counter.value > best) best = ap.counter.value;
      }
    }
  };
  consider(id, 'hand');
  for (const src of liveSources(s, card.owner, live)) consider(src, 'field');
  return best;
}

/**
 * The only cards `attacker` may attack, if a permanent lock is active (OP17-044 Captain John);
 * null when no lock applies. Several locks admit the union of their cards (QA-OP17 OP17-044).
 */
export function attackLock(s: State, attacker: PlayerId, live = false): InstanceId[] | null {
  const defender = other(attacker);
  let out: InstanceId[] | null = null;
  for (const src of liveSources(s, defender, live)) {
    if (!ON_FIELD.has(s.cards[src]!.zone)) continue;
    for (const ab of permanents(s, src)) {
      if ((ab.zone ?? 'field') !== 'field') continue;
      const c: Ctx = { s, you: defender, self: src, live };
      if (!allHold(c, ab.conditions)) continue;
      for (const ap of ab.apply) {
        if (!('lockAttackTarget' in ap)) continue;
        if (rel(c, ap.lockAttackTarget.attacker) !== attacker) continue;
        out = [...(out ?? []), ...pool(c, ap.lockAttackTarget.only)];
      }
    }
  }
  return out;
}

/**
 * "Your Character cards are played rested" (G50): does a permanent effect of `p`'s field make the
 * card `card` that `p` is playing enter rested? The card is read where it is (a hand, a trash, a
 * Life or deck top, the [Trigger] slot) by its printed values.
 */
export function playsRested(s: State, p: PlayerId, card: InstanceId, live = true): boolean {
  for (const src of liveSources(s, p, live)) {
    if (!ON_FIELD.has(s.cards[src]!.zone)) continue;
    for (const ab of permanents(s, src)) {
      if ((ab.zone ?? 'field') !== 'field') continue;
      const c: Ctx = { s, you: p, self: src, live };
      if (!allHold(c, ab.conditions)) continue;
      const walk = (aps: readonly Continuous[]): boolean =>
        aps.some((ap) =>
          'playRested' in ap
            ? matches(c, card, ap.playRested)
            : 'tiers' in ap && ap.tiers.some((t) => holds(c, t.when) && walk(t.apply)),
        );
      if (walk(ab.apply)) return true;
    }
  }
  return false;
}

/**
 * "Your face-up Life cards are placed at the bottom of your deck instead of being added to your
 * hand" (ST-10-14 wave G1, ST13-003): does a live permanent of `p`'s field say so now?
 */
export function faceUpLifeToDeckBottom(s: State, p: PlayerId): boolean {
  for (const src of liveSources(s, p, true)) {
    if (!ON_FIELD.has(s.cards[src]!.zone)) continue;
    for (const ab of permanents(s, src)) {
      if ((ab.zone ?? 'field') !== 'field') continue;
      const c: Ctx = { s, you: p, self: src, live: true };
      if (!allHold(c, ab.conditions)) continue;
      if (ab.apply.some((ap) => 'faceUpLifeToDeckBottom' in ap)) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------------------------
// Restrictions and discounts on a player (M4b wave 1)
//
// A restriction on a player ("you cannot play Character cards with a base cost of 5 or more during
// this turn", "you cannot draw cards using your own effects") and a pending one-shot discount ("the
// next time you play [Trafalgar Law] ... the cost will be reduced by 2") are modifiers on that
// player's Leader, which never leaves the field, so they expire with the same durations as any other.
// ---------------------------------------------------------------------------------------------

function leaderMods(
  s: State,
  p: PlayerId,
  kind:
    | 'cannotDraw'
    | 'cannotPlay'
    | 'playCost'
    | 'cannotSetDon'
    | 'cannotLifeToHand'
    | 'playerCannotAttackTarget'
    | 'onPlayNegated'
    | 'playerCannotBlock',
) {
  const leader = s.players[p].leader;
  return s.mods.filter((m) => m.kind === kind && m.target === leader);
}

/**
 * "You cannot set DON!! cards as active using Character effects" is in force for `p` (G21): an
 * effect whose source is a Character, of either player, cannot set `p`'s DON!! active. Effects of
 * Leaders, Stages and Events are not stopped, and neither is the Refresh Phase.
 */
/**
 * "You cannot attack a Leader during this turn" (OP-06 wave G3, OP06-026): does a restriction on
 * player `p` stop `attacker` (any of their Leader or Characters) from attacking `target`?
 */
export const attackBarredForPlayer = (
  s: State,
  p: PlayerId,
  attacker: InstanceId,
  target: InstanceId,
): boolean =>
  leaderMods(s, p, 'playerCannotAttackTarget').some(
    (m) => !!m.filter && matches({ s, you: p, self: attacker, live: false }, target, m.filter),
  );

/**
 * "Your opponent cannot activate [Blocker] during this turn" stops `p`'s `blocker` (P-rest wave G1).
 * A lock with a filter ("a [Blocker] Character that has 5000 or more power", Q-BLOCK, owner
 * 2026-12-21) is judged live, by the blocker's current power or cost as it tries to block.
 */
export const blockBarredForPlayer = (s: State, p: PlayerId, blocker: InstanceId): boolean =>
  leaderMods(s, p, 'playerCannotBlock').some(
    (m) => !m.filter || matches({ s, you: p, self: blocker, live: false }, blocker, m.filter),
  );

export const cannotSetDonByCharacter = (s: State, p: PlayerId): boolean =>
  leaderMods(s, p, 'cannotSetDon').length > 0;

/** "Cannot add Life cards to your hand using your own effects" is in force for `p` (G60). */
export const cannotLifeToHandByEffect = (s: State, p: PlayerId): boolean =>
  leaderMods(s, p, 'cannotLifeToHand').length > 0;

/**
 * "Your [On Play] effects are negated" is in force for `p` (held wave G4, OP09-081): a timed
 * modifier on `p`'s Leader, or a permanent `restrict` on a player of a live (not negated) field card
 * of either side whose conditions hold, naming `p`.
 */
export function onPlayNegated(s: State, p: PlayerId): boolean {
  if (leaderMods(s, p, 'onPlayNegated').length > 0) return true;
  for (const q of [p, other(p)]) {
    for (const src of liveSources(s, q, true)) {
      for (const ab of permanents(s, src)) {
        if ((ab.zone ?? 'field') !== 'field') continue;
        const hit = ab.apply.some(
          (ap) =>
            'restrict' in ap &&
            ap.restrict.what === 'onPlayNegated' &&
            typeof ap.restrict.target === 'string',
        );
        if (!hit) continue;
        const c: Ctx = { s, you: q, self: src, live: true };
        if (!allHold(c, ab.conditions)) continue;
        for (const ap of ab.apply)
          if (
            'restrict' in ap &&
            ap.restrict.what === 'onPlayNegated' &&
            typeof ap.restrict.target === 'string' &&
            rel(c, ap.restrict.target) === p
          )
            return true;
      }
    }
  }
  return false;
}

/** "Cannot draw cards using your own effects" is in force for `p`. */
export const cannotDrawByEffect = (s: State, p: PlayerId): boolean =>
  leaderMods(s, p, 'cannotDraw').length > 0;

/**
 * Is `p` barred from playing this card (a `cannotPlay` filter matches it)? Plays by any means,
 * unless the restriction says `from: 'hand'`: then only a play from the hand by paying its cost,
 * not one by an effect (official Q&A, OP13-028 Shanks).
 */
export function playBlocked(s: State, p: PlayerId, card: InstanceId, byEffect = false): boolean {
  const leader = s.players[p].leader;
  return leaderMods(s, p, 'cannotPlay').some(
    (m) =>
      m.filter &&
      (m.from !== 'hand' || (!byEffect && s.cards[card]?.zone === 'hand')) &&
      matches({ s, you: p, self: leader, live: true }, card, m.filter),
  );
}

/**
 * What `p` pays to play this card from hand: its current cost, changed by the pending one-shot
 * discounts that match it and by permanent `playCost` effects on the field (G5). `used` are the
 * one-shot discounts that applied (they are spent when it is paid); permanent ones are never spent.
 */
export function playCostOf(
  s: State,
  p: PlayerId,
  card: InstanceId,
  live = false,
): { cost: number; used: number[] } {
  const base = (live ? deriveLive(s, card) : derive(s, card)).cost ?? 0;
  const leader = s.players[p].leader;
  let delta = 0;
  const used: number[] = [];
  for (const m of leaderMods(s, p, 'playCost')) {
    if (m.filter && !matches({ s, you: p, self: leader, live }, card, m.filter)) continue;
    delta += m.amount;
    used.push(m.id);
  }
  // Permanent reductions of the cost of playing cards from your hand (OP18-097, OP-18 wave G5):
  // read on the card's current cost, so "a cost of 2 or more" sees the cost before the reduction.
  if (s.cards[card]?.zone === 'hand')
    for (const src of liveSources(s, p, live))
      for (const ab of permanents(s, src)) {
        if ((ab.zone ?? 'field') !== 'field') continue;
        const c: Ctx = { s, you: p, self: src, live };
        if (!allHold(c, ab.conditions)) continue;
        for (const ap of ab.apply)
          if ('playCost' in ap && pool(c, ap.playCost.target).includes(card))
            delta += num(c, ap.playCost.amount);
      }
  return { cost: Math.max(0, base + delta), used };
}
