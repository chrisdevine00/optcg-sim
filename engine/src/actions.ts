/**
 * Legal actions, their reasons, and how each one changes the game (ARCHITECTURE §2.3).
 *
 * One function, `check`, decides whether an intent is legal and, if not, why (`whyNot`). The
 * enumeration in `legalActions` produces exactly the intents `check` accepts; a property test holds
 * the two together. `reduce` validates with `check`, so it never has to enumerate.
 */
import type {
  Action,
  DiceRound,
  InstanceId,
  Intent,
  OptionChoice,
  PlayerId,
  Reason,
} from './api.ts';
import { hasTiming, optionalCost, type Ability } from './abilities.ts';
import { attackCostOf, derive } from './derive.ts';
import {
  allHold,
  attackBarredForPlayer,
  blockBarredForPlayer,
  attackLock,
  counterOf,
  matches,
  payable,
  playBlocked,
  playCostOf,
  type Ctx,
} from './effects/eval.ts';
import { answerEffect, costText, pushEffect } from './effects/run.ts';
import type { Draft } from './draft.ts';
import { OPENING_HAND } from './defs.ts';
import {
  advance,
  answerAbilityOptional,
  answerTrigger,
  applyReplacement,
  beginAttack,
  beginEndPhase,
  fireActor,
  fireBattling,
  fireFor,
  hasScriptedTrigger,
  choosePending,
  declineReplacement,
  makeRoom,
  pendingLife,
  push,
  top,
} from './flow.ts';
import { addModifier, draw, endGame, giveDon, moveCard, rest, shuffleDeck } from './ops/index.ts';
import { gameInt } from './rng.ts';
import { other, turnsOf, type Choice, type DecisionState, type State } from './state.ts';

const r = (text: string, rule?: string): Reason => (rule ? { text, rule } : { text });

// ---------------------------------------------------------------------------------------------
// Shared predicates
// ---------------------------------------------------------------------------------------------

function isOwnLeaderOrCharacter(s: State, p: PlayerId, id: InstanceId): boolean {
  const c = s.cards[id];
  return !!c && c.owner === p && (c.zone === 'leader' || c.zone === 'characters');
}

/** The player's own first turn: turn 1 for the first player, turn 2 for the second (CR 6-5-6-1). */
function firstTurnOf(s: State): boolean {
  // By the turn count, not the number: an extra turn shifts parity (OP-05 wave G6).
  return turnsOf(s, s.active) <= 1;
}

/** Cards that may be trashed from hand for their Counter value (CR 7-1-3-1-1; OP-18 wave G1). */
const counterCard = (category: string) => category === 'Character' || category === 'Stage';

function eventAbility(s: State, cardId: string, t: 'main' | 'counter'): Ability | undefined {
  return s.defs[cardId]!.abilities.find((a) => hasTiming(a, t));
}

const ctx = (s: State, p: PlayerId, self: InstanceId): Ctx => ({ s, you: p, self });

/** Can `p` activate this Event's [Main] or [Counter] from hand: its cost plus its activation costs? */
function eventPayable(s: State, p: PlayerId, card: InstanceId, ab: Ability): boolean {
  const cost = playCostOf(s, p, card).cost;
  // A "you may" activation cost can always be skipped (CR 8-3-1-4): only the card's own cost must
  // be payable to play it; the activation cost is asked afterwards (B-1).
  const costs = ab.kind === 'activate' && !optionalCost(ab) ? ab.cost : undefined;
  return payable(ctx(s, p, card), costs, { playCost: cost, exclude: card });
}

function sick(s: State, id: InstanceId): boolean {
  const c = s.cards[id]!;
  return c.zone === 'characters' && c.played === s.turn;
}

// ---------------------------------------------------------------------------------------------
// check: null when legal, otherwise the first reason it is not
// ---------------------------------------------------------------------------------------------

/** Field types each action needs (M2-06, M2-18): checked before any field is read. */
const SHAPES: Record<string, Record<string, 'string' | 'boolean' | 'stringOrNull'>> = {
  roll: {},
  chooseFirst: { goFirst: 'boolean' },
  mulligan: { redraw: 'boolean' },
  playCard: { card: 'string' },
  giveDon: { target: 'string' },
  activate: { card: 'string', ability: 'string' },
  attack: { attacker: 'string', target: 'string' },
  endTurn: {},
  block: { blocker: 'stringOrNull' },
  counter: { card: 'string', target: 'string' },
  endCounter: {},
  trigger: { activate: 'boolean' },
  optional: { accept: 'boolean' },
  pick: {},
  done: {},
  order: { first: 'string' },
  concede: {},
};

function shapeError(a: unknown): Reason | null {
  if (!a || typeof a !== 'object') return r('That is not an action.');
  const t = (a as { type?: unknown }).type;
  if (typeof t !== 'string' || !(t in SHAPES)) return r('That is not an action.');
  for (const [k, kind] of Object.entries(SHAPES[t]!)) {
    const v = (a as Record<string, unknown>)[k];
    const ok = kind === 'stringOrNull' ? v === null || typeof v === 'string' : typeof v === kind;
    if (!ok) return r(`That action is missing its ${k}.`);
  }
  return null;
}

export function check(s: State, player: PlayerId, a: Intent | null): Reason | null {
  if (s.result) return r('The game is over.');
  if (player !== 'p1' && player !== 'p2') return r('That is not a player in this game.');
  const bad = shapeError(a);
  if (bad || !a) return bad ?? r('That is not an action.');
  if (a.type === 'concede') return null; // CR 1-2-3: either player, at any time.
  const dec = s.decision;
  if (!dec) return r('Nothing is waiting for a decision.');
  if (dec.player !== player) return r('Your opponent is deciding right now.');
  const kindOf: Partial<Record<Intent['type'], string>> = {
    roll: 'roll',
    chooseFirst: 'chooseFirst',
    mulligan: 'mulligan',
    playCard: 'main',
    giveDon: 'main',
    activate: 'main',
    attack: 'main',
    endTurn: 'main',
    block: 'block',
    counter: 'counter',
    endCounter: 'counter',
    trigger: 'trigger',
    optional: 'optional',
    pick: 'choose',
    done: 'choose',
    order: 'order',
    concede: '',
  };
  if (kindOf[a.type] !== dec.kind && !(a.type === 'activate' && dec.kind === 'counter'))
    return wrongWindow(a.type);
  const ps = s.players[player];
  switch (a.type) {
    case 'chooseFirst':
      return typeof a.goFirst === 'boolean' ? null : r('Choose first or second.');
    case 'mulligan':
      return typeof a.redraw === 'boolean' ? null : r('Keep or redraw.');
    case 'endTurn':
    case 'roll':
      return null;
    case 'playCard': {
      const c = s.cards[a.card];
      if (!c || c.owner !== player || c.zone !== 'hand')
        return r('You can only play cards from your hand.', 'CR 6-5-3-1');
      const def = s.defs[c.card]!;
      const main = def.category === 'Event' ? eventAbility(s, c.card, 'main') : undefined;
      if (def.category === 'Event' && !main)
        return r(
          def.abilities.length === 0
            ? "This card's effect is not automated yet."
            : 'This Event has no [Main] effect to activate in your Main Phase.',
          def.abilities.length === 0 ? 'effect-dsl E-D8' : 'CR 6-5-3-1',
        );
      if (main && !eventPayable(s, player, a.card, main))
        return r("You can't pay this Event's cost and activation cost together.", 'CR 8-3-1-3');
      if (playBlocked(s, player, a.card))
        return r('An effect says you cannot play this card right now.', 'CR 1-3-3');
      const cost = playCostOf(s, player, a.card).cost;
      if (cost > ps.donActive)
        return r(
          `You need ${cost} active DON!! to play this card; you have ${ps.donActive}.`,
          'CR 2-7-2',
        );
      return null;
    }
    case 'giveDon':
      if (ps.donActive < 1)
        return r('You have no active DON!! in your cost area to give.', 'CR 6-5-5-1');
      if (!isOwnLeaderOrCharacter(s, player, a.target))
        return r('DON!! can only be given to your Leader or one of your Characters.', 'CR 6-5-5-1');
      return null;
    case 'activate': {
      const c = s.cards[a.card];
      if (dec.kind === 'counter') {
        // An Event's [Counter] in the Counter Step (CR 7-1-3-1-2): costs are paid at activation;
        // its targets are chosen while it resolves (CR 8-4-4).
        if (!c || c.owner !== player || c.zone !== 'hand')
          return r('Counters are used from your hand.', 'CR 7-1-3-1-1');
        const ab = s.defs[c.card]!.abilities.find((x) => x.id === a.ability);
        if (!ab || !hasTiming(ab, 'counter'))
          return r("This card's [Counter] effect is not automated yet.", 'effect-dsl E-D8');
        if (!eventPayable(s, player, a.card, ab))
          return r("You can't pay this Event's cost and activation cost together.", 'CR 8-3-1-3');
        return null;
      }
      if (!c || c.owner !== player || !['leader', 'characters', 'stage'].includes(c.zone))
        return r('Only cards on your field have [Activate: Main] effects.', 'CR 10-2-2-1');
      const ab = s.defs[c.card]!.abilities.find((x) => x.id === a.ability);
      if (!ab || !hasTiming(ab, 'activateMain'))
        return r("This card's effect is not automated yet.", 'effect-dsl E-D8');
      if (derive(s, a.card).negated) return r("This card's effects are negated.", 'CR 8-2-1-1');
      if (ab.oncePerTurn && s.oncePerTurn.includes(`${a.card}/${ab.id}`))
        return r('[Once Per Turn]: already used this turn.', 'CR 10-2-13-1');
      if (!allHold(ctx(s, player, a.card), ab.conditions))
        return r("This effect's condition is not met.", 'CR 8-3-2-3');
      if (ab.kind === 'activate' && !payable(ctx(s, player, a.card), ab.cost))
        return r("You can't pay this effect's cost.", 'CR 8-3-1-3');
      return null;
    }
    case 'attack':
      return checkAttack(s, player, a.attacker, a.target);
    case 'block': {
      if (a.blocker === null) return null;
      const b = s.battle!;
      const c = s.cards[a.blocker];
      if (!c || !isOwnLeaderOrCharacter(s, player, a.blocker))
        return r('Only your Leader or one of your Characters can block.', 'CR 10-1-4-1');
      if (!derive(s, a.blocker).keywords.includes('Blocker'))
        return r("This card doesn't have [Blocker].", 'CR 10-1-4-1');
      // The card being attacked may use a [Blocker] another card's effect gave it against that
      // attack, rested as it is (official OP16 Q&A Q31, OP16-048 Buggy). Its own [Blocker], printed
      // or from its own text, protects only "one of your other cards" (CR 10-1-4-1).
      const self = a.blocker === b.target;
      if (
        self &&
        !s.mods.some(
          (m) =>
            m.kind === 'grant' &&
            m.keyword === 'Blocker' &&
            m.target === a.blocker &&
            m.source !== a.blocker,
        )
      )
        return r("The card being attacked can't use its own [Blocker].", 'CR 10-1-4-1');
      if (c.rested && !self) return r("A rested card can't block.", 'CR 10-1-4-1');
      // Blocking rests the blocker, so a card that cannot be rested cannot block (rules-digest 57).
      if (derive(s, a.blocker).cannotBeRested)
        return r('An effect says this card cannot be rested, so it cannot block.', 'QA-GR');
      if (derive(s, a.blocker).cannotBlock)
        return r('An effect says this card cannot activate [Blocker].', 'CR 1-3-3');
      if (blockBarredForPlayer(s, player, a.blocker))
        return r('An effect says you cannot activate [Blocker] during this turn.', 'CR 1-3-3');
      if (derive(s, b.attacker).keywords.includes('Unblockable'))
        return r('This attacker has [Unblockable]: [Blocker] cannot be activated.', 'CR 10-1-7-1');
      if (derive(s, b.attacker).noBlocker)
        return r('An effect says [Blocker] cannot be activated against this attack.', 'CR 1-3-3');
      return null;
    }
    case 'counter': {
      const c = s.cards[a.card];
      if (!c || c.owner !== player || c.zone !== 'hand')
        return r('Counters are used from your hand.', 'CR 7-1-3-1-1');
      const def = s.defs[c.card]!;
      if (def.category === 'Event')
        return r(
          eventAbility(s, c.card, 'counter')
            ? "Activate this Event's [Counter] effect instead; it chooses its targets as it resolves."
            : "This card's [Counter] effect is not automated yet.",
          'CR 7-1-3-1-2, effect-dsl E-D8',
        );
      // CR 7-1-3-1-1 names Character cards, the only cards with a printed Counter (CR 2-10-2); a Stage
      // an effect gives a Counter (OP18-021) is used the same way (OP-18 wave G1, docs/OPEN-QUESTIONS).
      if (!counterCard(def.category) || !counterOf(s, a.card))
        return r('This card has no Counter value.', 'CR 7-1-3-1-1');
      if (!isOwnLeaderOrCharacter(s, player, a.target))
        return r('A Counter gives power to your Leader or one of your Characters.', 'CR 7-1-3-1-1');
      return null;
    }
    case 'endCounter':
      return null;
    case 'trigger': {
      if (typeof a.activate !== 'boolean') return r('Activate or not.');
      const card = pendingLife(s);
      if (a.activate && (card === null || !hasScriptedTrigger(s, card)))
        return r(
          card !== null && s.defs[s.cards[card]!.card]!.hasTrigger
            ? "This card's [Trigger] is not automated yet."
            : 'This card has no [Trigger].',
          'CR 10-1-5-1',
        );
      if (a.activate && card !== null && !triggerPayable(s, player, card))
        return r("You can't pay this [Trigger]'s cost.", 'CR 8-3-1-3');
      return null;
    }
    case 'optional':
      if (a.accept && dec.noAccept) return r("You can't pay this effect's cost now.", 'CR 8-3-1-3');
      return null;
    case 'pick':
      return checkPick(s, a.choice);
    case 'done': {
      const picked = dec.picked?.length ?? 0;
      if (picked < (dec.min ?? 0))
        return r(`Choose ${(dec.min ?? 0) - picked} more.`, 'CR 8-4-4-1');
      return overBound(dec);
    }
    case 'order':
      return (dec.candidates ?? []).includes(a.first)
        ? null
        : r('That is not one of the things to order.');
  }
}

/** A `choose` whose picks so far add up over its total bound cannot be finished (OP09-018). */
function overBound(dec: DecisionState): Reason | null {
  const lim = dec.limits;
  if (lim?.total === undefined) return null;
  const keys = (dec.candidates ?? []).map(choiceKey);
  const total = (dec.picked ?? []).reduce(
    (a, x) => a + (lim.costs[keys.indexOf(choiceKey(x))] ?? 0),
    0,
  );
  return total > lim.total
    ? r(`Their total ${lim.what ?? 'cost'} must be ${lim.total} or less.`)
    : null;
}

function wrongWindow(t: Intent['type']): Reason {
  switch (t) {
    case 'playCard':
    case 'giveDon':
    case 'activate':
    case 'attack':
    case 'endTurn':
      return r('You can only do that in your Main Phase, outside a battle.', 'CR 6-5-2');
    case 'block':
      return r('Blockers are chosen in the Block Step.', 'CR 7-1-2');
    case 'counter':
    case 'endCounter':
      return r('Counters are used in the Counter Step when you are attacked.', 'CR 7-1-3');
    default:
      return r('That is not the decision being asked for.');
  }
}

function checkAttack(
  s: State,
  p: PlayerId,
  attacker: InstanceId,
  target: InstanceId,
): Reason | null {
  if (firstTurnOf(s)) return r('Neither player can battle on their first turn.', 'CR 6-5-6-1');
  const a = s.cards[attacker];
  if (!a || !isOwnLeaderOrCharacter(s, p, attacker))
    return r('Only your Leader or one of your Characters can attack.', 'CR 7-1-1-1');
  if (a.rested) return r('Rested cards cannot attack.', 'CR 7-1-1-1');
  const dv = derive(s, attacker);
  if (dv.cannotAttack) return r('An effect says this card cannot attack.', 'CR 1-3-3');
  // Attacking rests the attacker, so a card that cannot be rested cannot attack (rules-digest 57).
  if (dv.cannotBeRested)
    return r('An effect says this card cannot be rested, so it cannot attack.', 'QA-GR');
  // "Cannot attack unless your opponent trashes 2 cards from their hand" (OP-08 wave G1): the
  // attack is legal only while its cost can be paid (official OP-11 Q&A, OP11-058 Q29).
  if (dv.attackCosts.length > 0 && !payable(ctx(s, p, attacker), attackCostOf(s, attacker)))
    return r(
      `An effect says this card can attack only if you ${costText(attackCostOf(s, attacker))}, and you can't.`,
      'OP08-043',
    );
  const kw = dv.keywords;
  const isSick = sick(s, attacker);
  if (isSick && !kw.includes('Rush') && !kw.includes('Rush: Character'))
    return r("A Character can't attack on the turn it is played.", 'CR 3-7-4');
  const t = s.cards[target];
  if (!t || t.owner === p || (t.zone !== 'leader' && t.zone !== 'characters'))
    return r("You can attack only your opponent's Leader or Characters.", 'CR 7-1');
  if (t.zone === 'characters' && !t.rested && !dv.attackActive)
    return r("Active Characters can't be attacked.", 'CR 7-1-1-2');
  // "Cannot attack your opponent's Characters with a base cost of 7 or less" (G47).
  if (
    dv.cannotAttackTarget.some((f) =>
      matches({ s, you: p, self: attacker, live: false }, target, f),
    )
  )
    return r('An effect says this card cannot attack that card.', 'CR 1-3-3');
  // "You cannot attack a Leader during this turn" (OP-06 wave G3): a restriction on the player.
  if (attackBarredForPlayer(s, p, attacker, target))
    return r('An effect says you cannot attack that card this turn.', 'CR 1-3-3');
  if (isSick && !kw.includes('Rush') && t.zone === 'leader')
    return r(
      '[Rush: Character] can attack only Characters on the turn it is played.',
      'CR 10-1-6-1',
    );
  const lock = attackLock(s, p);
  if (lock && !lock.includes(target))
    return r(
      `An effect lets you attack only ${[...new Set(lock.map((id) => s.defs[s.cards[id]!.card]!.name))].join(' or ') || 'nothing'} right now.`,
      'OP17-044',
    );
  return null;
}

/**
 * Can the pending [Trigger]'s own cost be paid? The revealed card still sits in the Life zone while
 * the decision is open, but it is no longer one of your Life cards (CR 4-6-3): by the time the cost
 * is paid it has left for the resolving area. So a Life cost (`lifeToHand`, `trashLife`,
 * `turnLifeFace*`) is checked against the Life cards without it (review m6b-OP-08 R2, OP08-117).
 */
function triggerPayable(s: State, p: PlayerId, card: InstanceId): boolean {
  const ab = s.defs[s.cards[card]!.card]!.abilities.find((x) => x.kind === 'trigger');
  if (!ab || ab.kind !== 'trigger') return false;
  if (!ab.cost || ab.cost.length === 0) return true;
  const ps = s.players[p];
  const without: State = {
    ...s,
    players: { ...s.players, [p]: { ...ps, life: ps.life.filter((id) => id !== card) } },
  };
  return payable(ctx(without, p, card), ab.cost);
}

function choiceKey(x: Choice): string {
  if (typeof x === 'string') return x;
  if ('option' in x) return `option:${x.option}`;
  return x.from === 'given' ? `given:${x.card}` : x.from;
}

/** `whole`: as one card of a whole answer, whatever has to be picked with it or after it. */
function checkPick(s: State, choice: Choice, whole = false): Reason | null {
  const dec = s.decision!;
  const okShape =
    typeof choice === 'string' ||
    (choice !== null &&
      typeof choice === 'object' &&
      (('from' in choice && typeof choice.from === 'string') ||
        ('option' in choice && typeof (choice as OptionChoice).option === 'string')));
  if (!okShape) return r('That card cannot be chosen here.');
  const cands = dec.candidates ?? [];
  const picked = dec.picked ?? [];
  const keys = cands.map(choiceKey);
  const key = choiceKey(choice);
  const i = keys.indexOf(key);
  if (i < 0) return r('That card cannot be chosen here.');
  const idx = picked.map((x) => keys.indexOf(choiceKey(x)));
  const pickedOf = (j: number): number => idx.filter((x) => x === j).length;
  const counts = dec.counts;
  // Canonical order: picks of an unordered set go in candidate order (ADR 0003). A DON!! class
  // may be picked again while it still holds DON!! (E-D4).
  const last = idx.length ? idx[idx.length - 1]! : -1;
  if (i < last || (i === last && (!counts || pickedOf(i) >= counts[i]!)))
    return r('Choose cards in the listed order (they are an unordered set).');
  if (picked.length >= (dec.max ?? 1)) return r('You have already chosen as many as allowed.');
  const lim = dec.limits;
  if (lim) {
    if (lim.names && idx.some((j) => lim.names![j] === lim.names![i]))
      return r('The cards must have different card names.', 'OP17-118');
    if (lim.total !== undefined) {
      // Feasibility-aware (official Q&A, OP09-018: a -2000 and a 6000 Character together make
      // 4000): a pick is legal while some completion stays within the limit, so the later
      // candidates' negative contributions (up to the remaining picks) are counted in.
      const total = idx.reduce((a, j) => a + (lim.costs[j] ?? 0), 0) + (lim.costs[i] ?? 0);
      const slots = (dec.max ?? 1) - picked.length - 1;
      const later = lim.costs
        .slice(i + 1)
        .filter((x) => x < 0)
        .sort((x, y) => x - y)
        .slice(0, Math.max(0, slots));
      if (total + later.reduce((a, x) => a + x, 0) > lim.total)
        return r(`Their total ${lim.what ?? 'cost'} must be ${lim.total} or less.`);
    }
  }
  // A DON!! whose return would leave a later cost of the ability unpayable (E-D6, R1): some allowed
  // vector must still be reachable in canonical order (the classes before this one are done).
  if (
    dec.fits &&
    !dec.fits.some((v) =>
      v.every((x, j) => {
        const n = pickedOf(j) + (j === i ? 1 : 0);
        return j < i ? x === n : x >= n;
      }),
    )
  )
    return r('That DON!! is needed to pay a later cost of this effect.', 'CR 8-3-1-3');
  if (whole) return null;
  // Completability lookahead: enough candidates must remain to reach the minimum.
  const need = (dec.min ?? 0) - picked.length - 1;
  let room = counts ? counts[i]! - pickedOf(i) - 1 : 0;
  for (let j = i + 1; j < cands.length; j++) room += counts ? counts[j]! : 1;
  if (room < need) return r('That choice could not be completed.');
  return null;
}

// ---------------------------------------------------------------------------------------------
// Enumeration
// ---------------------------------------------------------------------------------------------

/**
 * Every card that can be part of the answer to a `choose`, in candidate order. `legalActions` has only
 * those that can be picked next: with "choose 2", the last candidate is not among them, as nothing is
 * left to pick after it. Undefined where the two are the same.
 */
export function wholePicks(s: State): Extract<Action, { type: 'pick' }>[] | undefined {
  const dec = s.decision;
  if (s.result || dec?.kind !== 'choose' || dec.counts || (dec.min ?? 0) < 2) return undefined;
  const all = (dec.candidates ?? []).filter((c) => checkPick(s, c, true) === null);
  return all.some((c) => checkPick(s, c) !== null)
    ? all.map((choice) => ({ type: 'pick' as const, choice, player: dec.player }))
    : undefined;
}

export function legalActions(s: State): Action[] {
  if (s.result) return [];
  const dec = s.decision;
  const out: Action[] = [];
  if (dec) {
    const p = dec.player;
    const ps = s.players[p];
    switch (dec.kind) {
      case 'roll':
        out.push({ type: 'roll', player: p });
        break;
      case 'chooseFirst':
        out.push({ type: 'chooseFirst', goFirst: true, player: p });
        out.push({ type: 'chooseFirst', goFirst: false, player: p });
        break;
      case 'mulligan':
        out.push({ type: 'mulligan', redraw: false, player: p });
        out.push({ type: 'mulligan', redraw: true, player: p });
        break;
      case 'main': {
        for (const id of ps.hand) {
          if (check(s, p, { type: 'playCard', card: id }) === null)
            out.push({ type: 'playCard', card: id, player: p });
        }
        if (ps.donActive > 0) {
          for (const id of [ps.leader, ...ps.characters])
            out.push({ type: 'giveDon', target: id, player: p });
        }
        for (const id of [ps.leader, ...ps.characters, ...ps.stage]) {
          for (const ab of s.defs[s.cards[id]!.card]!.abilities) {
            if (hasTiming(ab, 'activateMain')) {
              if (check(s, p, { type: 'activate', card: id, ability: ab.id }) === null)
                out.push({ type: 'activate', card: id, ability: ab.id, player: p });
            }
          }
        }
        if (!firstTurnOf(s)) {
          const opp = s.players[other(p)];
          const targets = [opp.leader, ...opp.characters];
          for (const a of [ps.leader, ...ps.characters]) {
            if (s.cards[a]!.rested) continue;
            for (const t of targets) {
              if (checkAttack(s, p, a, t) === null)
                out.push({ type: 'attack', attacker: a, target: t, player: p });
            }
          }
        }
        out.push({ type: 'endTurn', player: p });
        break;
      }
      case 'block':
        for (const id of [ps.leader, ...ps.characters]) {
          if (check(s, p, { type: 'block', blocker: id }) === null)
            out.push({ type: 'block', blocker: id, player: p });
        }
        out.push({ type: 'block', blocker: null, player: p });
        break;
      case 'counter': {
        const targets = [ps.leader, ...ps.characters];
        for (const id of ps.hand) {
          const def = s.defs[s.cards[id]!.card]!;
          if (def.category === 'Event') {
            const ab = eventAbility(s, def.id, 'counter');
            if (ab && check(s, p, { type: 'activate', card: id, ability: ab.id }) === null)
              out.push({ type: 'activate', card: id, ability: ab.id, player: p });
            continue;
          }
          if (!counterCard(def.category) || !counterOf(s, id)) continue;
          for (const t of targets) out.push({ type: 'counter', card: id, target: t, player: p });
        }
        out.push({ type: 'endCounter', player: p });
        break;
      }
      case 'trigger': {
        const card = pendingLife(s);
        if (card !== null && hasScriptedTrigger(s, card) && triggerPayable(s, p, card))
          out.push({ type: 'trigger', activate: true, player: p });
        out.push({ type: 'trigger', activate: false, player: p });
        break;
      }
      case 'optional':
        if (!dec.noAccept) out.push({ type: 'optional', accept: true, player: p });
        out.push({ type: 'optional', accept: false, player: p });
        break;
      case 'choose':
        for (const c of dec.candidates ?? []) {
          if (checkPick(s, c) === null) out.push({ type: 'pick', choice: c, player: p });
        }
        if ((dec.picked?.length ?? 0) >= (dec.min ?? 0) && overBound(dec) === null)
          out.push({ type: 'done', player: p });
        break;
      case 'order':
        for (const c of dec.candidates ?? [])
          if (typeof c === 'string') out.push({ type: 'order', first: c, player: p });
        break;
    }
  }
  // CR 1-2-3: a player may concede at any time. The list holds the decider's actions only;
  // `reduce` also accepts a concession from the other player.
  if (dec) out.push({ type: 'concede', player: dec.player });
  return out;
}

// ---------------------------------------------------------------------------------------------
// Applying an action
// ---------------------------------------------------------------------------------------------

export function apply(d: Draft, a: Action): void {
  const s = d.s;
  const p = a.player;
  if (a.type === 'concede') {
    d.emit({ type: 'Conceded', player: p });
    endGame(d, { winner: other(p), reason: 'concede' });
    return;
  }
  const dec = s.decision!;
  s.decision = null;
  switch (a.type) {
    case 'roll': {
      let n: number;
      [n, s.rng] = gameInt(s.rng, 6);
      const before = s.setup.rolls!;
      const open = before.at(-1);
      const both = open !== undefined && open.p2 === undefined;
      const round: DiceRound = { ...(both ? open : {}), [p]: n + 1 };
      const rolls = [...(both ? before.slice(0, -1) : before), round];
      s.setup = { ...s.setup, rolls };
      d.emit({ type: 'DieRolled', player: p, value: n + 1, round: rolls.length });
      if (!both) break;
      const winner = round.p1 === round.p2 ? null : round.p1! > round.p2! ? 'p1' : 'p2';
      d.emit({ type: 'RollDecided', round: rolls.length, winner, p1: round.p1, p2: round.p2 });
      const f = top(d);
      if (winner && f?.f === 'setup') {
        s.setup = { ...s.setup, chooser: winner };
        f.step = 'chooseFirst';
      }
      break;
    }
    case 'chooseFirst': {
      s.first = a.goFirst ? p : other(p);
      s.active = s.first;
      d.emit({ type: 'FirstPlayerChosen', chooser: p, first: s.first });
      const f = top(d);
      if (f?.f === 'setup') f.step = 'startOfGame';
      break;
    }
    case 'mulligan': {
      s.setup = { ...s.setup, mulliganed: { ...s.setup.mulliganed, [p]: true } };
      d.emit({ type: 'Mulligan', player: p, redraw: a.redraw });
      if (a.redraw) {
        // CR 5-2-1-6-1: return the whole hand, reshuffle, draw 5.
        for (const id of d.ro(p).hand.slice())
          moveCard(d, id, 'deck', { extra: { reason: 'mulligan' } });
        shuffleDeck(d, p);
        draw(d, p, OPENING_HAND);
      }
      break;
    }
    case 'playCard':
      push(d, { f: 'play', card: a.card, player: p, step: 'pay' });
      break;
    case 'giveDon':
      giveDon(d, p, a.target);
      break;
    case 'activate': {
      if (dec.kind === 'counter') {
        // An Event [Counter]: reveal, pay, trash, then resolve (CR 7-1-3-1-2, 8-4-2); afterwards
        // the Counter Step asks again.
        push(d, { f: 'play', card: a.card, player: p, step: 'pay', counter: true });
        break;
      }
      const c = d.card(a.card);
      const ab = s.defs[c.card]!.abilities.find((x) => x.id === a.ability)!;
      d.emit({
        type: 'EffectActivated',
        player: p,
        instance: a.card,
        card: c.card,
        ability: ab.id,
      });
      pushEffect(d, a.card, c.card, ab, p, 'effect');
      break;
    }
    case 'attack':
      // CR 7-1-1-1, after any cost the attack carries (OP-08 wave G1).
      beginAttack(d, p, a.attacker, a.target);
      break;
    case 'endTurn':
      d.emit({ type: 'MainPhaseEnded', player: p, turn: s.turn });
      beginEndPhase(d);
      break;
    case 'block': {
      const b = { ...s.battle! };
      s.battle = b;
      b.step = 'blockEnd';
      if (a.blocker !== null) {
        rest(d, a.blocker);
        b.blocker = a.blocker;
        b.target = a.blocker;
        b.keys = { ...b.keys, target: d.card(a.blocker).key };
        d.emit({
          type: 'BlockerActivated',
          blocker: a.blocker,
          card: d.card(a.blocker).card,
          player: p,
        });
        fireFor(d, [p], 'onBlock', () => [a.blocker!]);
        // "When your opponent activates [Blocker]" (OP15-119).
        fireActor(d, 'blockerActivated', p);
      } else {
        d.emit({ type: 'NoBlock', player: p });
      }
      // The battle's two cards are final (ST-01-09 wave G1).
      fireBattling(d);
      break;
    }
    case 'counter': {
      const c = d.card(a.card);
      const amount = counterOf(s, a.card, true) ?? 0;
      moveCard(d, a.card, 'trash', { revealed: true, extra: { reason: 'counter' } });
      addModifier(d, {
        kind: 'power',
        target: a.target,
        amount,
        duration: { kind: 'battle' },
        controller: p,
        source: null,
      });
      d.emit({ type: 'CounterPlayed', card: c.card, target: a.target, amount, player: p });
      break;
    }
    case 'endCounter':
      s.battle = { ...s.battle!, step: 'counterEnd' };
      break;
    case 'trigger':
      answerTrigger(d, a.activate);
      break;
    case 'optional':
      if (dec.purpose === 'replacement') {
        if (a.accept) applyReplacement(d, dec.replacement!);
        else {
          d.emit({ type: 'ReplacementDeclined', ability: dec.replacement!.ability, player: p });
          declineReplacement(d, dec.replacement!);
        }
      } else if (dec.purpose === 'effect') {
        answerEffect(d, a.accept);
      } else {
        answerAbilityOptional(d, a.accept);
      }
      break;
    case 'pick': {
      const picked = [...(dec.picked ?? []), a.choice];
      if (picked.length >= (dec.max ?? 1) && !dec.asksOn) completeChoice(d, dec.purpose, picked);
      else s.decision = { ...dec, picked };
      break;
    }
    case 'done':
      completeChoice(d, dec.purpose, dec.picked ?? []);
      break;
    case 'order':
      if (dec.purpose === 'pending') choosePending(d, a.first);
      else answerEffect(d, a.first);
      break;
  }
}

function completeChoice(
  d: Draft,
  purpose: NonNullable<State['decision']>['purpose'],
  picked: Choice[],
): void {
  if (purpose === 'characterLimit') {
    makeRoom(d, picked[0] as InstanceId);
    return;
  }
  if (purpose === 'effect') {
    answerEffect(d, picked);
    return;
  }
  throw new Error(`No handler for choice ${String(purpose)}`);
}

export { advance };
