/**
 * The effect interpreter (ARCHITECTURE §2.4, effect-dsl.md §4). An `effect` frame runs one compiled
 * instruction per call. A choice posts a decision and returns; the answer lands in the frame's
 * `got`, and the next call resumes the same instruction. Zone transfers that replacements can see
 * (K.O., removal, play) push their own frames above this one, so they run before the next
 * instruction, as the CR orders them.
 */
import type { Cost, Duration as DslDuration, EffectAction, Selector } from '@optcg/cards';
import type { DonClass, InstanceId, PlayerId } from '../api.ts';
import type { Ability, InternalStep } from '../abilities.ts';
import { hasTiming, optionalCost } from '../abilities.ts';
import type { Draft } from '../draft.ts';
import { recordHandTrashed } from '../history.ts';
import { isServerGame } from '../rng.ts';
import {
  abilityOf,
  collectReplacements,
  fireDonReturned,
  fireTrashedFromHand,
  pop,
  push,
  pushKo,
  pushRemove,
  sourceInfo,
  top,
} from '../flow.ts';
import {
  addModifier,
  draw,
  endGame,
  hooks,
  lastKnown,
  leaveField,
  lifeToHand,
  markKnown,
  moveCard,
  orderLife,
  payDon,
  placeLife,
  rest,
  setActive,
  shuffleDeck,
} from '../ops/index.ts';
import type { Dest, Restriction } from '@optcg/cards';
import {
  other,
  turnsOf,
  type DecisionState,
  type Duration,
  type Ev,
  type Frame,
  type Got,
} from '../state.ts';
import { restBlocked, restCostBlocked } from '../derive.ts';
import { program, type Instr } from './compile.ts';
import { restrictionMod } from './layers.ts';
import {
  allHold,
  cannotDrawByEffect,
  cannotLifeToHandByEffect,
  cannotSetDonByCharacter,
  costIsSecret,
  dvOf,
  hiddenPool,
  openCosts,
  holds,
  lifeFaceEnds,
  matches,
  num,
  onPlayNegated,
  payable,
  playBlocked,
  pool,
  rel,
  reservedActive,
  donClasses,
  donReturnFits,
  type Ctx,
} from './eval.ts';

type EffectFrame = Extract<Frame, { f: 'effect' }>;
const WAIT = Symbol('wait');
type Out = 'next' | 'jump' | typeof WAIT | 'stop';

export function ctxOf(d: Draft, f: EffectFrame): Ctx {
  return {
    s: d.s,
    you: f.controller,
    self: f.card,
    b: f.b,
    did: f.did,
    n: f.n,
    ev: f.ev,
    live: true,
  };
}

/**
 * How an effect's play of a card reads for a `cardPlayed` watcher: by a Character or not (G25).
 * A [Trigger] is not "a Character's effect" even on a Character card: playing a Character with a
 * Character card's [Trigger] effect is not playing it using a Character effect (official OP12-081
 * Koala Q&A, W57-R4), so a frame of a `trigger` ability reads as `effect`.
 */
function viaOf(d: Draft, f: EffectFrame): 'effect' | 'characterEffect' {
  if (abilityOf(d.s, f.cardId, f.ability)?.kind === 'trigger') return 'effect';
  return d.s.defs[f.cardId]?.category === 'Character' ? 'characterEffect' : 'effect';
}

/**
 * The cards of `ids` that were in a hand are now trashed by this effect (or cost): tell the
 * watchers, one event per owner with that owner's count (G22). `held` is read before the move.
 */
function handTrashed(
  d: Draft,
  f: EffectFrame,
  held: { owner: PlayerId; wasHand: boolean }[],
  cost: boolean,
): void {
  for (const p of ['p1', 'p2'] as const) {
    const n = held.filter((x) => x.wasHand && x.owner === p).length;
    if (n > 0) recordHandTrashed(d, p, n);
    if (n > 0) fireTrashedFromHand(d, p, n, f.card, f.controller, cost);
  }
}

const heldOf = (d: Draft, ids: InstanceId[]): { owner: PlayerId; wasHand: boolean }[] =>
  ids.map((id) => ({ owner: d.card(id).owner, wasHand: d.card(id).zone === 'hand' }));

/**
 * "Activate up to 1 Event ... from your hand" / "activate the [Main] effect of an Event ... in your
 * trash" (D2). A candidate has a [Main] whose activation costs can be paid now (the Event itself is
 * not a card to pay them with); a chooser who cannot pick any simply activates nothing.
 *
 * From the hand the Event goes through the play frame, free of its printed cost: revealed, trashed,
 * its [Main] run, and watchers of "when you activate an Event" and the history see an activation
 * (official OP12-041 Q&A). From the trash only the [Main] runs and the card stays; no watcher sees
 * an Event activated (official EB03-031 Q&A: it "differs from activating the Event card itself").
 */
function activateEvent(d: Draft, f: EffectFrame, what: Selector): Out {
  const c = ctxOf(d, f);
  const you = f.controller;
  const ids = select(d, f, what, {
    role: 'target',
    verb: 'activate',
    restrict: (id) => {
      const def = d.s.defs[d.card(id).card]!;
      if (def.category !== 'Event') return false;
      const main = def.abilities.find((x) => hasTiming(x, 'main'));
      if (!main) return false;
      const costs = main.kind === 'activate' && !optionalCost(main) ? main.cost : undefined;
      return payable({ ...c, self: id }, costs, { exclude: id });
    },
  });
  if (ids === WAIT) return WAIT;
  const id = ids[0];
  if (id === undefined) return 'next';
  f.acted = true;
  if (d.card(id).zone === 'hand') {
    push(d, { f: 'play', card: id, player: you, step: 'pay', free: true });
    return 'next';
  }
  const cardId = d.card(id).card;
  const main = d.s.defs[cardId]!.abilities.find((x) => hasTiming(x, 'main'))!;
  d.emit({
    type: 'EffectActivated',
    player: you,
    instance: id,
    card: cardId,
    ability: main.id,
    timing: 'main',
    keys: { instance: d.card(id).key },
  });
  pushEffect(d, id, cardId, main, you, 'effect');
  return 'next';
}

/** Push an effect frame for an ability (an activation, a pending auto, a payload). */
export function pushEffect(
  d: Draft,
  card: InstanceId,
  cardId: string,
  ab: Ability,
  controller: PlayerId,
  part: 'effect' | 'instead',
  opts: { start?: number; delayed?: boolean; ev?: Ev; b?: Record<string, InstanceId[]> } = {},
): void {
  // An optional auto, an auto with a cost, or an Event whose activation cost is worded "you
  // may" (CR 8-3-1-4): ask first.
  const optionalAuto =
    part === 'effect' &&
    ((ab.kind === 'auto' && (ab.optional === true || (ab.cost?.length ?? 0) > 0)) ||
      optionalCost(ab));
  const f: EffectFrame = {
    f: 'effect',
    card,
    cardId,
    ability: ab.id,
    part,
    controller,
    ip: opts.start ?? 0,
    stage: optionalAuto && !opts.delayed ? 'ask' : 'run',
  };
  if (opts.delayed) f.delayed = true;
  if (opts.ev) f.ev = opts.ev;
  if (opts.b) f.b = opts.b;
  push(d, f);
}

function take(f: EffectFrame): Got | undefined {
  const g = f.got;
  if (g !== undefined) delete f.got;
  return g;
}

function ask(
  d: Draft,
  f: EffectFrame,
  dec: Omit<DecisionState, 'purpose' | 'source'>,
): typeof WAIT {
  const ab = abilityOf(d.s, f.cardId, f.ability);
  d.s.decision = {
    ...dec,
    purpose: 'effect',
    source: sourceInfo(d.s, f.card, f.cardId, f.ability, ab?.label),
  };
  return WAIT;
}

const nameOf = (d: Draft, f: EffectFrame): string => d.s.defs[f.cardId]?.name ?? f.cardId;

export function runEffect(d: Draft, f: EffectFrame): void {
  const ab = abilityOf(d.s, f.cardId, f.ability);
  if (!ab) {
    pop(d);
    return;
  }
  d.ops++;
  if (f.stage === 'ask') {
    // A [Once Per Turn] already spent (two events of one action queued the same ability, W57-R5):
    // nothing to ask, the effect would be skipped on acceptance anyway.
    if (
      f.got === undefined &&
      f.part === 'effect' &&
      ab.oncePerTurn &&
      d.s.oncePerTurn.includes(`${f.card}/${ab.id}`)
    ) {
      pop(d);
      return;
    }
    // Its conditions are read when it activates (CR 8-4-1-1): not met, nothing to ask.
    if (
      f.got === undefined &&
      f.part === 'effect' &&
      ab.kind === 'auto' &&
      !allHold(ctxOf(d, f), ab.conditions)
    ) {
      pop(d);
      return;
    }
    askUse(d, f, ab);
    return;
  }
  const prog = program(ab, f.part);
  if (f.ip === 0 && !f.delayed && f.ph === undefined && f.got === undefined && !f.did) {
    // Start of resolution: [Once Per Turn] is spent now (CR 10-2-13-1, E-D9); conditions are
    // checked again on resolution (CR 8-3-2-3, 8-4-1).
    if (f.part === 'effect' && ab.kind !== 'replacement' && ab.kind !== 'permanent') {
      // A [Trigger]'s `conditions` are checked as for `auto` (BACKLOG OP-13 g4): "[Trigger] If ...".
      if ((ab.kind === 'auto' || ab.kind === 'trigger') && !allHold(ctxOf(d, f), ab.conditions)) {
        pop(d);
        return;
      }
      if (ab.oncePerTurn) {
        const key = `${f.card}/${ab.id}`;
        if (d.s.oncePerTurn.includes(key)) {
          pop(d);
          return;
        }
        d.opt().push(key);
      }
    }
    f.did = [];
  }
  const ins = prog[f.ip];
  if (!ins) {
    pop(d);
    return;
  }
  const out = exec(d, f, ins, ab);
  if (out === 'next') {
    f.ip += 1;
    delete f.ph;
    delete f.tmp;
    delete f.acted;
  } else if (out === 'stop') {
    pop(d);
  }
}

/** A cost in the card's words, for prompts (flows F8d): "DON!! −1", "trash 1 card from your hand". */
export function costText(costs: readonly Cost[] | undefined): string {
  const words = (costs ?? []).map((k) => {
    if ('donMinus' in k) return `DON!! −${k.donMinus}`;
    if ('returnDon' in k)
      return typeof k.returnDon === 'number'
        ? `return ${k.returnDon} DON!!`
        : 'atLeast' in k.returnDon
          ? `return ${k.returnDon.atLeast} or more DON!!`
          : `return ${k.returnDon.n} active DON!!`;
    if ('returnGivenDon' in k)
      return `return ${k.returnGivenDon} given DON!! to your cost area rested`;
    if ('giveDon' in k)
      return 'from' in k.giveDon
        ? `give ${k.giveDon.n} of your opponent's rested DON!!`
        : `give ${k.giveDon.n} active DON!!`;
    if ('ko' in k)
      return [k.ko.from].flat().includes('stage')
        ? 'K.O. 1 of your Stages'
        : 'K.O. 1 of your Characters';
    if ('turnLifeFaceDown' in k)
      return typeof k.turnLifeFaceDown === 'number'
        ? `turn ${k.turnLifeFaceDown} of your Life cards face-down`
        : k.turnLifeFaceDown.from === 'any'
          ? 'turn 1 of your face-up Life cards face-down'
          : `turn the ${endWords(k.turnLifeFaceDown.from)} of your Life cards face-down`;
    if ('power' in k)
      return `give your Leader ${k.power.amount > 0 ? '+' : '\u2212'}${Math.abs(k.power.amount)} power`;
    if ('restDon' in k) return `rest ${String(k.restDon)} DON!!`;
    if ('trash' in k || 'reveal' in k) {
      const sel = 'trash' in k ? k.trash : k.reveal;
      const n = sel.pick && 'exactly' in sel.pick ? sel.pick.exactly : 1;
      const f = sel.filter;
      const what =
        f && 'typeIncludes' in f
          ? ` with a type including "${f.typeIncludes}"`
          : f && 'type' in f
            ? ` {${f.type}}`
            : '';
      if ('trash' in k && !hiddenPool(sel)) return `trash ${n} of your Characters${what}`;
      return `${'trash' in k ? 'trash' : 'reveal'} ${n} card${n === 1 ? '' : 's'}${what} from your hand`;
    }
    if ('restSelf' in k) return 'rest this card';
    if ('trashSelf' in k) return 'trash this card';
    if ('lifeToHand' in k)
      return k.lifeToHand.n === 'all'
        ? 'add all of your Life cards to your hand'
        : `add ${k.lifeToHand.n} of your Life cards to your hand`;
    if ('turnLifeFaceUp' in k)
      return typeof k.turnLifeFaceUp === 'number'
        ? `turn ${k.turnLifeFaceUp} of your Life cards face-up`
        : `turn the ${endWords(k.turnLifeFaceUp.from)} of your Life cards face-up`;
    if ('mill' in k) return `trash ${k.mill} cards from the top of your deck`;
    if ('trashLife' in k && typeof k.trashLife === 'object')
      return 'trash the top or bottom card of your Life cards';
    if ('rest' in k) {
      const n = k.rest.pick && 'exactly' in k.rest.pick ? k.rest.pick.exactly : 1;
      // OP-07 wave G3: a replacement's payload may rest the opponent's Characters.
      if (k.rest.owner === 'opponent')
        return `rest ${n} of your opponent's Character${n === 1 ? '' : 's'}`;
      return `rest ${n} of your cards`;
    }
    if ('move' in k) {
      const zs = Array.isArray(k.move.from) ? k.move.from : [k.move.from];
      if (zs.includes('self'))
        return `place this card ${k.to.zone === 'deck' ? `at the ${k.to.position === 'top' ? 'top' : 'bottom'} of your deck` : `in your ${k.to.zone}`}`;
      // Either player's Character or Stage to its owner's deck (OP-06 wave G1).
      if (
        k.move.owner !== 'you' &&
        k.to.zone === 'deck' &&
        zs.every((z) => z === 'characters' || z === 'stage')
      )
        return `place 1 ${k.move.owner === 'opponent' ? "of your opponent's " : ''}${zs.includes('stage') ? (zs.includes('characters') ? 'Character or Stage' : 'Stage') : 'Character'}${k.move.owner === 'opponent' ? 's' : ''} at the ${k.to.position === 'top' ? 'top' : 'bottom'} of the owner's deck`;
      // A card from your hand to your deck (EB01-030, owner 2026-12-21: the order is an option).
      if (
        zs.length === 1 &&
        zs[0] === 'hand' &&
        k.to.zone === 'deck' &&
        k.move.pick &&
        'exactly' in k.move.pick
      ) {
        const n = k.move.pick.exactly;
        return `place ${n} card${n === 1 ? '' : 's'} from your hand at the ${k.to.position === 'top' ? 'top' : 'bottom'} of your deck`;
      }
      return 'move cards';
    }
    if ('oneOf' in k) return k.oneOf.map((a) => costText(a)).join(' or ');
    return '';
  });
  return words.filter(Boolean).join(' and ');
}

/** One alternative of an "A or B" cost, in words: the costs of the list that differ from the others. */
function altText(list: readonly Cost[], ab: Ability): string {
  const all = ab.kind === 'auto' || ab.kind === 'activate' || ab.kind === 'trigger' ? ab.cost : [];
  const common = (all ?? []).filter((k) => !('oneOf' in k));
  const own = list.filter((k) => !common.includes(k));
  // Alternatives that are the same costs in another order ("in any order", EB01-030, owner
  // 2026-12-21) differ only in the order: say it.
  const same = (a: readonly Cost[]) =>
    a.length === own.length &&
    a.every((k) => own.some((o) => JSON.stringify(o) === JSON.stringify(k)));
  const others = (all ?? []).flatMap((k) => ('oneOf' in k ? k.oneOf : [])).filter((a) => a !== own);
  if (own.length > 1 && others.some((a) => same(a.filter((k) => !common.includes(k)))))
    return `first ${own.map((k) => costText([k])).join(', then ')}`;
  return costText(own);
}

/** An optional auto, or an auto with a cost (CR 8-1-2, 8-3-1-4): ask before anything else. */
function askUse(d: Draft, f: EffectFrame, ab: Ability): void {
  const g = take(f);
  if (g !== undefined) {
    if (g === true) {
      f.stage = 'run';
    } else {
      d.emit({
        type: 'EffectDeclined',
        player: f.controller,
        instance: f.card,
        card: f.cardId,
        ability: f.ability,
      });
      pop(d);
    }
    return;
  }
  const costs = ab.kind === 'auto' || ab.kind === 'activate' ? ab.cost : undefined;
  const ok = payable(ctxOf(d, f), costs);
  const secret = costIsSecret(costs);
  // A cost that cannot be paid on public information: nothing happens. If payability depends on
  // the hand, ask anyway (with "use" unavailable) so the opponent learns nothing (ADR 0005). An
  // Event's optional cost is always asked, so playing it for no effect is visible (B-1).
  const eventCost = ab.kind === 'activate';
  if (!ok && !secret && !eventCost) {
    pop(d);
    return;
  }
  const dec: Omit<DecisionState, 'purpose' | 'source'> = {
    kind: 'optional',
    player: f.controller,
    prompt: `${nameOf(d, f)}: ${costText(costs) ? `pay ${costText(costs)} to ` : ''}use this effect${ab.label ? ` (${ab.label})` : ''}?${ok ? '' : " You can't pay its cost."}`,
    role: 'use',
  };
  if (!ok) dec.noAccept = true;
  if (secret) dec.secret = true;
  ask(d, f, dec);
}

function exec(d: Draft, f: EffectFrame, ins: Instr, ab: Ability): Out {
  switch (ins.k) {
    case 'pay': {
      const costs = (
        f.part === 'instead' && ab.kind === 'replacement'
          ? ab.instead
          : ab.kind !== 'permanent' && ab.kind !== 'replacement'
            ? (ab.cost ?? [])
            : []
      ) as Cost[];
      // An alternative's payments carry their own straight list (G19).
      // The costs still to pay after this one: a DON!! return keeps them payable (E-D6, R1).
      if (ins.list) {
        const at = (ins.at ?? 0) + 1;
        return payCost(d, f, ins.cost, reservedActive(ins.list, at), ins.list.slice(at));
      }
      const idx = costs.indexOf(ins.cost);
      const later = idx < 0 ? [] : costs.slice(idx + 1);
      return payCost(d, f, ins.cost, reservedActive(costs, idx + 1), later);
    }
    case 'alt': {
      // "A or B" (G19): the alternatives that can be paid now; one is taken without asking.
      const c = ctxOf(d, f);
      const ok = ins.alts.map((_, i) => i).filter((i) => payable(c, ins.alts[i]));
      // In a server game it is asked whenever the other player cannot rule out a choice, so that
      // asking does not tell what the hand holds (OP06-033 with [The Ark Noah] in play).
      const open = isServerGame(d.s) ? ins.alts.filter((a) => payable(c, openCosts(a))) : [];
      const secret = open.length > 1 && open.some((a) => costIsSecret(a));
      if (ok.length === 0) {
        d.emit({
          type: 'EffectDeclined',
          player: f.controller,
          instance: f.card,
          card: f.cardId,
          ability: f.ability,
          reason: 'costNotPaid',
        });
        return 'stop';
      }
      let pick = ok[0]!;
      if (ok.length > 1 || secret) {
        const g = take(f);
        if (g === undefined || !Array.isArray(g)) {
          const options = ok.map((i) => ({
            id: String(i),
            label: altText(ins.alts[i]!, ab),
          }));
          return ask(d, f, {
            kind: 'choose',
            player: f.controller,
            prompt: `${nameOf(d, f)}: choose how to pay.`,
            min: 1,
            max: 1,
            candidates: options.map((o) => ({ option: o.id }) as never),
            picked: [],
            role: 'mode',
            options,
            ...(secret ? { secret: true } : {}),
          });
        }
        pick = Number((g[0] as { option: string }).option);
      }
      f.ip = ins.to[pick]!;
      return 'jump';
    }
    case 'paid':
      return 'next';
    case 'op':
      runInternal(d, f, ins.a);
      return 'next';
    case 'do': {
      // A count a `{ didCount }` reads (owner, 2026-12-21): the K.O. and removal frames this
      // action pushes mark each card they really move (`tmp.cnt`).
      if (ins.count && f.tmp?.cnt === undefined) f.tmp = { ...f.tmp, cnt: 0 };
      const out = action(d, f, ins.a);
      // "If you do" after an action (not a "you may"): the action did something (OP08-098).
      if (out === 'next' && ins.label && f.acted) f.did = [...(f.did ?? []), ins.label];
      if (out === 'next' && ins.count) f.n = { ...f.n, [`#${ins.label!}`]: f.tmp?.cnt ?? 0 };
      return out;
    }
    case 'jf':
      if (holds(ctxOf(d, f), ins.c)) return 'next';
      f.ip = ins.to;
      return 'jump';
    case 'jmp':
      f.ip = ins.to;
      return 'jump';
    case 'may': {
      const g = take(f);
      if (g === undefined)
        return ask(d, f, {
          kind: 'optional',
          player: f.controller,
          prompt: `${nameOf(d, f)}: ${ins.prompt ?? 'do this?'}`,
          role: 'use',
        });
      if (g === true) {
        f.did = [...(f.did ?? []), ins.label];
        return 'next';
      }
      f.ip = ins.to;
      return 'jump';
    }
    case 'mode': {
      const g = take(f);
      if (g === undefined) {
        const chooser = rel(ctxOf(d, f), ins.chooser);
        const options = ins.labels.map((label, i) => ({ id: String(i), label }));
        return ask(d, f, {
          kind: 'choose',
          player: chooser,
          prompt:
            chooser === f.controller
              ? `${nameOf(d, f)}: choose one.`
              : `Your opponent's ${nameOf(d, f)}: you choose one.`,
          min: 1,
          max: 1,
          candidates: options.map((o) => ({ option: o.id }) as never),
          picked: [],
          role: 'mode',
          options,
        });
      }
      const i = Number((Array.isArray(g) && (g[0] as { option: string }).option) || 0);
      d.emit({
        type: 'ModeChosen',
        instance: f.card,
        card: f.cardId,
        mode: i,
        // Both players see this event: the neutral wording, not the chooser's (M4a-11).
        label: ins.neutral?.[i] ?? ins.labels[i],
        player: rel(ctxOf(d, f), ins.chooser),
      });
      f.ip = ins.to[i]!;
      return 'jump';
    }
    case 'delay':
      // "At the end of this battle" (OP-02 wave G2) with no battle in progress has no time to run.
      if (ins.at === 'endOfThisBattle' && !d.s.battle) {
        f.ip = ins.to;
        return 'jump';
      }
      d.s.delayed = [
        ...d.s.delayed,
        {
          turn: d.s.turn,
          card: f.card,
          key: d.s.cards[f.card]?.key ?? '',
          cardId: f.cardId,
          ability: f.ability,
          controller: f.controller,
          start: f.ip + 1,
          ...(ins.at ? { at: ins.at } : {}),
          ...(f.b ? { b: f.b } : {}),
        },
      ];
      f.ip = ins.to;
      return 'jump';
    case 'fe': {
      const count = num(ctxOf(d, f), ins.n);
      if (count <= 0) {
        f.ip = ins.to;
        return 'jump';
      }
      f.loops = [...(f.loops ?? []), { start: f.ip + 1, left: count }];
      return 'next';
    }
    case 'feEnd': {
      const loops = [...(f.loops ?? [])];
      const lp = loops[loops.length - 1];
      if (!lp) return 'next';
      if (lp.left > 1) {
        loops[loops.length - 1] = { start: lp.start, left: lp.left - 1 };
        f.loops = loops;
        f.ip = ins.start;
        delete f.ph;
        delete f.tmp;
        return 'jump';
      }
      loops.pop();
      if (loops.length) f.loops = loops;
      else delete f.loops;
      return 'next';
    }
    case 'end':
      return 'stop';
  }
}

// ---------------------------------------------------------------------------------------------
// Selecting cards (effect-dsl §4.4, §4.11)
// ---------------------------------------------------------------------------------------------

interface SelectOpts {
  role: 'cost' | 'target';
  verb: string;
  /** Extra restriction the engine owns (a play from hand can only play Characters and Stages). */
  restrict?: (id: InstanceId) => boolean;
}

/**
 * The cards a selector picks. With a `pick`, the chooser is asked (one pick at a time, then
 * `done`); the answer arrives in `got`. Picks from a secret area are always asked, even with no
 * match, so the opponent cannot tell (CR 8-4-4-2, ADR 0005).
 */
function select(
  d: Draft,
  f: EffectFrame,
  sel: Selector,
  o: SelectOpts,
): InstanceId[] | typeof WAIT {
  const ids = selectCards(d, f, sel, o);
  if (ids === WAIT || !sel.reveal) return ids;
  if (sel.owner === 'opponent') {
    // "Choose N cards from your opponent's hand; your opponent reveals them" (OP-01 wave G2): the
    // blind pick is shown to both players at once (QA-OP01 Q87), in card id order (the hand's
    // order is not told), and the controller knows the cards while they stay in that hand.
    const holder = other(f.controller);
    const shown = ids.slice().sort((x, y) => {
      const a = d.card(x).card;
      const b = d.card(y).card;
      return a < b ? -1 : a > b ? 1 : x < y ? -1 : x > y ? 1 : 0;
    });
    for (const id of shown)
      d.emit({
        type: 'CardRevealed',
        instance: id,
        card: d.card(id).card,
        player: f.controller,
        from: 'hand',
        reason: 'effect',
        owner: holder,
      });
    if (shown.length) markKnown(d, shown, [f.controller]);
    return ids;
  }
  // "Reveal up to N ... from your hand" (OP10-119, OP10-058): the chosen cards are shown to the
  // opponent (CR 11-2-1), as a cost `reveal` shows them. Nothing is shown while a choice waits.
  // A card searched from the deck (OP-01 wave G1) is shown the same way, as `lookAtTop` shows one.
  const deck = sel.from === 'deck';
  for (const id of ids)
    d.emit({
      type: 'CardRevealed',
      instance: id,
      card: d.card(id).card,
      player: f.controller,
      from: deck ? 'deck' : 'hand',
      reason: deck ? 'search' : 'effect',
    });
  return ids;
}

function selectCards(
  d: Draft,
  f: EffectFrame,
  sel: Selector,
  o: SelectOpts,
): InstanceId[] | typeof WAIT {
  const c = ctxOf(d, f);
  const g = take(f);
  // A search of the whole deck (OP-18 wave G7): the cards that can be chosen are shown to the
  // chooser alone while they choose (`look`), and no longer once they have.
  const searchesDeck = (Array.isArray(sel.from) ? sel.from : [sel.from]).includes('deck');
  if (Array.isArray(g)) {
    if (searchesDeck) delete f.look;
    return bind(
      f,
      sel,
      g.filter((x): x is InstanceId => typeof x === 'string'),
    );
  }
  let cands = pool(c, sel);
  if (o.restrict) cands = cands.filter(o.restrict);
  if (!sel.pick) return bind(f, sel, cands);
  const pk = sel.pick;
  const exact = 'exactly' in pk;
  const n = 'exactly' in pk ? pk.exactly : 'upTo' in pk ? pk.upTo : cands.length;
  const chooser = rel(c, sel.chooser ?? 'you');
  if (sel.blind) {
    // Chosen face-down (QA-OP17 OP17-075): uniformly at random with the seeded RNG.
    const left = cands.slice();
    const out: InstanceId[] = [];
    while (out.length < n && left.length) out.push(left.splice(d.rand(left.length), 1)[0]!);
    return bind(f, sel, out);
  }
  const secret = hiddenPool(sel);
  if (!secret) {
    if (cands.length === 0) return bind(f, sel, []);
    if (exact && cands.length <= n) return bind(f, sel, cands);
  } else if (cands.length === 0 && !sel.filter && !o.restrict) {
    // The whole zone is empty, and a hand or deck size is public: no decision to hide (effect-dsl
    // 4.11: "with 0 candidates there is no decision"). With a filter an empty result stays asked,
    // so the opponent cannot tell a hand with no match from one with a match (CR 8-4-4-2).
    return bind(f, sel, []);
  }
  const max = Math.min(n, cands.length);
  const dec: Omit<DecisionState, 'purpose' | 'source'> = {
    kind: 'choose',
    player: chooser,
    prompt: `${nameOf(d, f)}: ${o.verb} ${exact ? max : `up to ${n}`} ${describe(sel, chooser === f.controller)}.`,
    min: exact ? max : 0,
    max,
    candidates: cands,
    picked: [],
    role: o.role,
  };
  if (secret) dec.secret = true;
  if (searchesDeck) f.look = cands.filter((id) => d.card(id).zone === 'deck');
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  if (secret && !sel.filter && zones.length === 1 && zones[0] === 'hand' && !o.restrict)
    dec.publicCount = true;
  // "Any number of" has no limit of its own.
  if (secret && !exact && !dec.publicCount && isServerGame(d.s))
    if (!('upTo' in pk) || n > cands.length) dec.asksOn = true;
  if ('upTo' in pk && pk.totalPower) {
    // "A total power of 4000 or less" (G55): the chosen cards' current power adds up; a
    // negative power counts as it is (official Q&A, OP09-018: -2000 and 6000 make 4000).
    dec.limits = {
      costs: cands.map((id) => dvOf(c, id).power ?? 0),
      total: num(c, pk.totalPower.lte),
      what: 'power',
    };
  } else if ('upTo' in pk && (pk.totalCost || pk.distinctNames)) {
    // "Total cost" is the current cost (CR 2-7-6): +12 cost cards are far over any budget.
    dec.limits = { costs: cands.map((id) => dvOf(c, id).cost ?? 0) };
    if (pk.totalCost && 'lte' in pk.totalCost) dec.limits.total = num(c, pk.totalCost.lte);
    if (pk.distinctNames) dec.limits.names = cands.map((id) => d.s.defs[d.s.cards[id]!.card]!.name);
  }
  return ask(d, f, dec);
}

function bind(f: EffectFrame, sel: Selector, ids: InstanceId[]): InstanceId[] {
  if (sel.bind) f.b = { ...f.b, [sel.bind]: ids };
  return ids;
}

function describe(sel: Selector, mine: boolean): string {
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  const whose =
    sel.owner === 'any' ? '' : (sel.owner === 'you') === mine ? 'your ' : "your opponent's ";
  const words: Record<string, string> = {
    leader: 'Leader',
    characters: 'Characters',
    stage: 'Stage',
    field: 'cards on the field',
    hand: 'cards in hand',
    trash: 'cards in trash',
    deckTop: 'top card of the deck',
    deck: 'cards in deck',
    donCostArea: 'DON!! cards',
    self: 'this card',
  };
  return `of ${whose}${zones.map((z) => words[z] ?? z).join(' or ')}`.replace(
    'of your this',
    'of this',
  );
}

// ---------------------------------------------------------------------------------------------
// Costs (CR 8-3-1)
// ---------------------------------------------------------------------------------------------

function payCost(
  d: Draft,
  f: EffectFrame,
  k: Cost,
  reserve: number,
  later: readonly Cost[] = [],
): Out {
  const c = ctxOf(d, f);
  const mine = f.controller;
  if ('donMinus' in k)
    return returnDon(d, f, k.donMinus, reserve, 'cost', false, mine, false, false, later);
  if ('returnDon' in k) {
    // The object form returns active cost-area DON!! only (G9).
    if (typeof k.returnDon === 'object' && 'atLeast' in k.returnDon)
      return returnDon(d, f, k.returnDon.atLeast, reserve, 'cost', false, mine, false, true, later);
    if (typeof k.returnDon !== 'number')
      return returnDon(d, f, k.returnDon.n, reserve, 'cost', true);
    return returnDon(d, f, k.returnDon, reserve, 'cost', false, mine, false, false, later);
  }
  if ('returnGivenDon' in k) return returnGivenDon(d, f, k.returnGivenDon);
  if ('restDon' in k) {
    const n = k.restDon === 'any' ? 0 : k.restDon;
    if (d.ro(f.controller).donActive < n) return anomaly(d, f, 'restDon');
    payDon(d, f.controller, n);
    return 'next';
  }
  if ('giveDon' in k) {
    // "Give N active DON!! cards to your Leader or 1 of your Characters" (G7): the DON!! leave the
    // cost area for the card and return at the next Refresh Phase like any given DON!! (CR 6-2-3).
    const g = k.giveDon;
    // "Give 1 of your opponent's rested DON!! cards to 1 of your opponent's Characters" (G20): the
    // DON!! are the opponent's, rested, and go to the opponent's own card; none of yours is spent.
    const fromOpp = 'from' in g && g.from === 'opponent';
    const donor = fromOpp ? other(f.controller) : f.controller;
    if (fromOpp ? d.ro(donor).donRested < g.n : d.ro(donor).donActive - reserve < g.n)
      return anomaly(d, f, 'giveDon');
    const ids = select(d, f, g.to, { role: 'cost', verb: 'give DON!! to' });
    if (ids === WAIT) return WAIT;
    const id = ids[0];
    if (id === undefined) return anomaly(d, f, 'giveDon');
    if (fromOpp) d.pl(donor).donRested -= g.n;
    else d.pl(donor).donActive -= g.n;
    d.wcard(id).don += g.n;
    d.emit({
      type: 'DonGiven',
      player: donor,
      target: id,
      card: d.card(id).card,
      count: g.n,
      rested: fromOpp,
      by: 'cost',
    });
    hooks.donGiven?.(d, id, g.n);
    return 'next';
  }
  if ('trash' in k) {
    if (!hiddenPool(k.trash)) return fieldCost(d, f, k.trash, { remove: 'trash' });
    const ids = select(d, f, k.trash, { role: 'cost', verb: 'trash' });
    if (ids === WAIT) return WAIT;
    const held = heldOf(d, ids);
    for (const id of ids) moveCard(d, id, 'trash', { revealed: true, extra: { reason: 'cost' } });
    handTrashed(d, f, held, true);
    return 'next';
  }
  if ('ko' in k) return fieldCost(d, f, k.ko, { ko: true });
  if ('reveal' in k) {
    const ids = select(d, f, k.reveal, { role: 'cost', verb: 'reveal' });
    if (ids === WAIT) return WAIT;
    for (const id of ids)
      d.emit({
        type: 'CardRevealed',
        instance: id,
        card: d.card(id).card,
        player: f.controller,
        reason: 'cost',
      });
    return 'next';
  }
  if ('restSelf' in k) {
    if (!d.s.cards[f.card]) return anomaly(d, f, 'restSelf');
    // The payer and the paying card are known, so a watcher that counts costs sees them (G4).
    rest(d, f.card, 'cost', f.controller, f.card);
    return 'next';
  }
  if ('trashSelf' in k) {
    const me = d.s.cards[f.card];
    if (!me || (me.zone !== 'characters' && me.zone !== 'stage')) return anomaly(d, f, 'trashSelf');
    const cause = { kind: 'cost', by: f.controller } as const;
    const lki = lastKnown(d, f.card, cause);
    const nid = leaveField(d, f.card, 'trash', cause);
    // A K.O. this effect makes afterwards still names this card as its source (G46).
    f.left = { id: nid, power: lki.power, basePower: lki.basePower, cost: lki.cost };
    return 'next';
  }
  if ('power' in k) {
    // "Give your active Leader -5000 power during this turn" (G62): the modifier is the payment.
    const ids = select(d, f, k.power.target, { role: 'cost', verb: 'give power to' });
    if (ids === WAIT) return WAIT;
    const id = ids[0];
    if (id === undefined || d.card(id).zone !== 'leader') return anomaly(d, f, 'power');
    addModifier(d, {
      kind: 'power',
      target: id,
      amount: k.power.amount,
      duration: duration(d, f, k.power.duration),
      controller: f.controller,
      source: f.card,
    });
    return 'next';
  }
  if ('lifeToHand' in k) {
    // "You cannot add Life cards to your hand using your own effects" covers a cost (G60).
    if (cannotLifeToHandByEffect(d.s, f.controller)) return anomaly(d, f, 'lifeToHand');
    return lifeToHandCost(d, f, k.lifeToHand);
  }
  if ('turnLifeFaceUp' in k && typeof k.turnLifeFaceUp !== 'number') {
    // One card at the top, the bottom or an end of your choice (G68).
    const end = faceCostEnd(d, f, k.turnLifeFaceUp.from, false);
    if (end === WAIT) return WAIT;
    if (end === undefined) return anomaly(d, f, 'turnLifeFaceUp');
    const life = d.ro(f.controller).life;
    turnFaceUp(d, end === 'top' ? life[0]! : life[life.length - 1]!, f.controller);
    return 'next';
  }
  if ('turnLifeFaceDown' in k && typeof k.turnLifeFaceDown !== 'number') {
    if (k.turnLifeFaceDown.from === 'any') {
      // ST-10-14 wave G4 (QA-ST13 Q9): any face-up card; the player picks one when there are two.
      const ups = d.ro(f.controller).life.filter((id) => d.card(id).faceUp);
      if (ups.length === 0) return anomaly(d, f, 'turnLifeFaceDown');
      let id = ups.length === 1 ? ups[0] : undefined;
      if (id === undefined) {
        const g = take(f);
        if (!Array.isArray(g))
          return ask(d, f, {
            kind: 'choose',
            player: f.controller,
            prompt: `${nameOf(d, f)}: choose 1 of your face-up Life cards to turn face-down.`,
            min: 1,
            max: 1,
            candidates: ups.slice().sort(),
            picked: [],
            role: 'cost',
          });
        id = g[0] as InstanceId;
      }
      turnFaceDown(d, [id], f.controller);
      return 'next';
    }
    const end = faceCostEnd(d, f, k.turnLifeFaceDown.from, true);
    if (end === WAIT) return WAIT;
    if (end === undefined) return anomaly(d, f, 'turnLifeFaceDown');
    const life = d.ro(f.controller).life;
    turnFaceDown(d, [end === 'top' ? life[0]! : life[life.length - 1]!], f.controller);
    return 'next';
  }
  if ('turnLifeFaceUp' in k) {
    for (let i = 0; i < (k.turnLifeFaceUp as number); i++) {
      const top = d.ro(f.controller).life[i];
      if (top === undefined || d.card(top).faceUp) return anomaly(d, f, 'turnLifeFaceUp');
      turnFaceUp(d, top, f.controller);
    }
    return 'next';
  }
  if ('turnLifeFaceDown' in k) {
    // The top N Life cards, all face-up, go face-down (G8). A fresh key: the card is hidden again,
    // and nothing the viewers saw while it was face-up links to it (CR 3-2-6-1 areas).
    const ids = d.ro(f.controller).life.slice(0, k.turnLifeFaceDown as number);
    if (ids.length < (k.turnLifeFaceDown as number) || ids.some((id) => !d.card(id).faceUp))
      return anomaly(d, f, 'turnLifeFaceDown');
    turnFaceDown(d, ids, f.controller);
    return 'next';
  }
  if ('trashLife' in k) {
    // "Trash N cards from the top of your Life cards" (G30): not damage, so no [Trigger]; each card
    // goes face up to the trash and the Life watchers (`lifeRemoved`) fire as for any Life move.
    // 'all' (G4): every Life card, as many as there are (at least one: `payable`).
    if (typeof k.trashLife === 'object') {
      // "From the top or bottom" (ST-10-14 wave G3): the end is asked when there are two.
      const life = d.ro(f.controller).life;
      if (life.length === 0) return anomaly(d, f, 'trashLife');
      let bottom = false;
      if (life.length > 1) {
        const end = lifeEnd(
          d,
          f,
          `${nameOf(d, f)}: trash the top or the bottom card of your Life cards?`,
        );
        if (end === WAIT) return WAIT;
        bottom = end === 'bottom';
      }
      moveCard(d, bottom ? life[life.length - 1]! : life[0]!, 'trash', {
        revealed: true,
        extra: { reason: 'cost' },
      });
      return 'next';
    }
    const n = k.trashLife === 'all' ? d.ro(f.controller).life.length : k.trashLife;
    if (d.ro(f.controller).life.length < n) return anomaly(d, f, 'trashLife');
    for (let i = 0; i < n; i++)
      moveCard(d, d.ro(f.controller).life[0]!, 'trash', {
        revealed: true,
        extra: { reason: 'cost' },
      });
    return 'next';
  }
  if ('mill' in k) {
    if (d.ro(f.controller).deck.length < k.mill) return anomaly(d, f, 'mill');
    for (let i = 0; i < k.mill; i++)
      moveCard(d, d.ro(f.controller).deck[0]!, 'trash', {
        revealed: true,
        extra: { reason: 'cost' },
      });
    return 'next';
  }
  if ('rest' in k) {
    const got = selectRest(d, f, k.rest, 'cost', reserve);
    if (got === WAIT) return WAIT;
    // Your own card pays as a cost; an opponent's Character (a replacement's payload, OP-07 wave
    // G3, OP07-029) is rested by your effect: "cannot be rested by your opponent's effects"
    // protects it and the watchers see a rest by your effect. Its owner's own "would be rested"
    // replacement (PRB02-006) is offered against it, through a `rest` frame (owner, OP-07.21,
    // 2026-12-21); the replacement that asked for this payload stays applied either way.
    const held: InstanceId[] = [];
    for (const id of got.ids)
      if (d.card(id).owner === f.controller) rest(d, id, 'cost', f.controller, f.card);
      else if (
        collectReplacements(d.s, id, 'rest', { kind: 'effect', by: f.controller }, [], f.card)
          .length > 0
      )
        held.push(id);
      else if (!rest(d, id, 'effect', f.controller, f.card)) return anomaly(d, f, 'rest');
    for (const id of held.slice().reverse())
      push(d, { f: 'rest', card: id, by: f.controller, source: f.card, considered: [] });
    if (got.don > 0) payDon(d, f.controller, got.don);
    return 'next';
  }
  if ('move' in k) {
    // Your own Character or Stage to your hand, the deck or the trash (G1): a removal with the
    // cause `cost`, so replacements and last-known information see it.
    if (onFieldZones(k.move))
      return fieldCost(d, f, k.move, {
        remove: k.to.zone as 'hand' | 'deck' | 'trash' | 'life',
        ...(k.to.zone === 'deck' ? { position: k.to.position === 'top' ? 'top' : 'bottom' } : {}),
        // A Character into its owner's Life (G61, OP09-101): the end, asked when it is "top or bottom".
        ...(k.to.zone === 'life'
          ? { position: k.to.position ?? 'top', faceUp: k.to.faceUp === true }
          : {}),
      } as FieldCostHow);
    const bottom = k.to.zone === 'deck' && k.to.position === 'bottom';
    let ids: InstanceId[];
    if (bottom && f.tmp?.sel) {
      ids = f.tmp.sel; // already chosen; waiting for the owner's order
    } else {
      const picked = select(d, f, k.move, { role: 'cost', verb: 'move' });
      if (picked === WAIT) return WAIT;
      ids = picked;
    }
    if (k.to.zone === 'deck' && k.to.position === 'shuffle')
      return shuffleIn(d, f, ids, k.move.owner, 'cost');
    if (bottom && ids.length > 1) return placeHandTrash(d, f, ids, k.to as Dest, 'cost');
    const held = heldOf(d, ids);
    placeCards(d, ids, k.to, 'cost');
    if (k.to.zone === 'trash') handTrashed(d, f, held, true);
    return 'next';
  }
  void c;
  return anomaly(d, f, Object.keys(k)[0] ?? 'cost');
}

type FieldCostHow =
  | { ko: true }
  | {
      remove: 'hand' | 'deck' | 'trash' | 'life';
      position?: 'top' | 'bottom' | 'topOrBottom';
      faceUp?: boolean;
    };

/** Does the selector read only Characters and Stage (a cost paid from the field)? */
function onFieldZones(sel: Selector): boolean {
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  return zones.every((z) => z === 'characters' || z === 'stage' || z === 'self');
}

/** The `ph` marker of a field cost whose removal frames have been pushed (see `fieldCost`). */
const FIELD_COST_PUSHED = 90;
/** The `ph` marker of a `ko` action whose K.O. frames have been pushed (see `action`). */
const KO_PUSHED = 91;
/** The `ph` marker of a counted `move` whose removal frames have been pushed (see `move`). */
const MOVE_PUSHED = 92;

/**
 * A cost that takes one of your own Characters or Stage off the field: trash, return to hand, the
 * deck, or a K.O. (M6b wave 1 G1). Each card goes through a `ko` or `remove` frame with the cause
 * `cost`, so a K.O. cost fires [On K.O.], a removal watcher sees it, replacements and last-known
 * information apply, and its given DON!! return. The frames run before the paying ability resumes
 * on this same instruction, which then checks that every chosen card left the field: a card that
 * "cannot be K.O.'d by effects" or whose K.O. was replaced did not pay (RL-16, CR 8-3-1-3), so the
 * effect after the colon does not resolve. Earlier costs stay paid, as in the official ruling.
 */
function fieldCost(d: Draft, f: EffectFrame, sel: Selector, how: FieldCostHow): Out {
  if (f.ph === FIELD_COST_PUSHED) {
    const chosen = f.tmp?.sel ?? [];
    if (chosen.every((id) => !d.s.cards[id])) return 'next';
    d.emit({
      type: 'EffectDeclined',
      player: f.controller,
      instance: f.card,
      card: f.cardId,
      ability: f.ability,
      reason: 'costNotPaid',
    });
    return 'stop';
  }
  // A selection already made waits for the end of the Life area the controller picks (G61).
  let ids = f.tmp?.sel;
  if (!ids) {
    const picked = select(d, f, sel, {
      role: 'cost',
      // A cost is not an effect (owner, 2026-12-21): an opponent's card that "cannot be removed by
      // your opponent's effects" may pay a move to its owner's deck or Life.
      verb: 'ko' in how ? 'K.O.' : 'move',
    });
    if (picked === WAIT) return WAIT;
    ids = picked;
  }
  if (ids.length === 0) return anomaly(d, f, 'field cost');
  let end: 'top' | 'bottom' | undefined =
    'ko' in how || how.position === 'topOrBottom' ? undefined : how.position;
  if (!('ko' in how) && how.position === 'topOrBottom') {
    f.tmp = { ...f.tmp, sel: ids };
    const e = lifeEnd(
      d,
      f,
      `${nameOf(d, f)}: place the Character at the top or the bottom of its owner's Life cards?`,
    );
    if (e === WAIT) return WAIT;
    end = e;
  }
  const group = ids.length > 1 ? d.s.nextMod++ : undefined;
  for (const id of ids.slice().reverse()) {
    const cause = { kind: 'cost', by: f.controller } as const;
    if ('ko' in how) pushKo(d, id, cause, group, f.left?.id ?? f.card, f.left);
    else
      pushRemove(
        d,
        id,
        how.remove,
        cause,
        end,
        group,
        undefined,
        how.remove === 'life' ? how.faceUp === true : undefined,
      );
  }
  f.ph = FIELD_COST_PUSHED;
  f.tmp = { ...f.tmp, sel: ids };
  return 'jump';
}

/**
 * A Life card the step was to add to the hand went to the deck instead (ST-10-14 wave G1), so the
 * step did not happen: an accepted "you may" around it no longer counts for its "If you do"
 * (review m6b-ST-10-14 R2; QA-ST13 Q4 rules the same for a cost). `acted` is already left unset for
 * a labelled `do`. Only the innermost `may` whose body holds this instruction is withdrawn.
 */
function notDone(d: Draft, f: EffectFrame): void {
  const ab = abilityOf(d.s, f.cardId, f.ability);
  if (!ab || !f.did?.length) return;
  const prog = program(ab, f.part);
  for (let j = f.ip - 1; j >= 0; j--) {
    const ins = prog[j]!;
    if (ins.k === 'may' && ins.to > f.ip) {
      f.did = f.did.filter((l) => l !== ins.label);
      return;
    }
  }
}

/** "Add N cards from the top (or top or bottom) of your Life cards to your hand" (CR 8-3-1; not damage). */
function lifeToHandCost(
  d: Draft,
  f: EffectFrame,
  spec: { from: 'top' | 'topOrBottom'; n: number | 'all' },
): Out {
  const p = f.controller;
  if (spec.n === 'all') {
    // Every Life card, from the top (G4): not damage, no [Trigger]; none is a legal payment.
    // G1: a face-up card sent to the deck instead was not added, so the cost was not paid (QA-ST13
    // Q4; review m6b-ST-10-14 R2). Every card still moves: the cost is carried out as far as it goes.
    let paid = true;
    for (const id of [...d.ro(p).life]) {
      const nid = moveCard(d, id, 'hand', { extra: { reason: 'life' } });
      if (d.card(nid).zone !== 'hand') paid = false;
    }
    if (!paid) {
      d.emit({
        type: 'EffectDeclined',
        player: p,
        instance: f.card,
        card: f.cardId,
        ability: f.ability,
        reason: 'costNotPaid',
      });
      return 'stop';
    }
    return 'next';
  }
  let done = f.ph ?? 0;
  while (done < spec.n) {
    const life = d.ro(p).life;
    if (life.length === 0) return anomaly(d, f, 'lifeToHand');
    let bottom = false;
    if (spec.from === 'topOrBottom' && life.length > 1) {
      f.ph = done;
      const end = lifeEnd(d, f);
      if (end === WAIT) return WAIT;
      bottom = end === 'bottom';
    }
    const nid = moveCard(d, bottom ? life[life.length - 1]! : life[0]!, 'hand', {
      extra: { reason: 'life' },
    });
    // ST-10-14 wave G1: a face-up card sent to the deck instead did not pay (QA-ST13 Q4).
    if (d.card(nid).zone !== 'hand') {
      d.emit({
        type: 'EffectDeclined',
        player: p,
        instance: f.card,
        card: f.cardId,
        ability: f.ability,
        reason: 'costNotPaid',
      });
      return 'stop';
    }
    done++;
  }
  return 'next';
}

/**
 * "The top or bottom of your Life cards": the controller picks the end, blind (Life is face-down,
 * so the choice tells nobody anything). Waits for the answer, then returns it.
 */
function lifeEnd(d: Draft, f: EffectFrame, prompt?: string): 'top' | 'bottom' | typeof WAIT {
  const g = take(f);
  if (!Array.isArray(g))
    return ask(d, f, {
      kind: 'choose',
      player: f.controller,
      prompt:
        prompt ??
        `${nameOf(d, f)}: add the top or the bottom card of your Life cards to your hand?`,
      min: 1,
      max: 1,
      candidates: [{ option: 'top' }, { option: 'bottom' }] as never,
      picked: [],
      role: 'mode',
      options: [
        { id: 'top', label: 'Top Life card' },
        { id: 'bottom', label: 'Bottom Life card' },
      ],
    });
  return (g[0] as { option: string }).option === 'bottom' ? 'bottom' : 'top';
}

const endWords = (from: 'top' | 'bottom' | 'topOrBottom'): string =>
  from === 'topOrBottom' ? 'top or bottom card' : `${from} card`;

/**
 * The end of your Life cards a face-turning cost uses (G68). Only the ends whose card is in the
 * needed face state can be chosen (a public fact); with two the controller picks one, which the
 * opponent sees. `undefined` when neither can be paid.
 */
function faceCostEnd(
  d: Draft,
  f: EffectFrame,
  from: 'top' | 'bottom' | 'topOrBottom',
  needFaceUp: boolean,
): 'top' | 'bottom' | undefined | typeof WAIT {
  const ends = lifeFaceEnds(d.s, f.controller, from, needFaceUp);
  if (ends.length < 2) return ends[0];
  return lifeEnd(
    d,
    f,
    `${nameOf(d, f)}: turn the top or the bottom card of your Life cards face-${needFaceUp ? 'down' : 'up'}?`,
  );
}

/**
 * Turn these face-up Life cards face-down (G8, G41): hidden again, each under a fresh handle so
 * nothing the viewers saw while it was face-up links to it. Public: the cards were face up.
 */
function turnFaceDown(d: Draft, ids: InstanceId[], player: PlayerId): void {
  for (const id of ids) {
    const w = d.wcard(id);
    w.faceUp = false;
    w.key = d.newKey();
  }
  d.emit({ type: 'LifeTurnedFaceDown', player, count: ids.length });
}

/** Turn a face-down Life card face-up: now public, under a fresh handle (CR 3-2-6-1 areas). */
function turnFaceUp(d: Draft, id: InstanceId, player: PlayerId): void {
  const w = d.wcard(id);
  w.faceUp = true;
  w.key = d.newKey();
  d.emit({
    type: 'CardRevealed',
    instance: id,
    card: w.card,
    player,
    from: 'life',
    reason: 'faceUp',
  });
}

/** Put cards in a destination, in the order given (hand and trash take the default order). */
function placeCards(d: Draft, ids: InstanceId[], to: Dest, reason: string): void {
  for (const id of ids) {
    const opts: {
      revealed: boolean;
      extra: Record<string, unknown>;
      position?: 'top' | 'bottom';
      faceUp?: boolean;
    } = {
      revealed: to.zone !== 'life' && to.zone !== 'deck',
      extra: { reason },
    };
    if (to.zone === 'deck' || to.zone === 'life')
      opts.position = to.position === 'bottom' ? 'bottom' : 'top';
    if (to.zone === 'life') opts.faceUp = to.faceUp === true;
    moveCard(d, id, to.zone, opts);
  }
}

/**
 * A choice among cards and DON!! cards in the cost area ("Rest up to a total of 2 of your
 * opponent's Characters or DON!! cards", "rest 2 of your cards", "rest any number of your DON!!").
 * Only active cards can be rested (CR 1-3-2-1). DON!! are chosen by class, as in a DON!! cost (E-D4).
 * `reserve` active DON!! stay for later costs. Returns the cards and how many DON!! were picked.
 */
function selectRest(
  d: Draft,
  f: EffectFrame,
  sel: Selector,
  role: 'cost' | 'target',
  reserve = 0,
): { ids: InstanceId[]; don: number } | typeof WAIT {
  const c = ctxOf(d, f);
  const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
  const withDon = zones.includes('donCostArea');
  const donOwner = rel(c, sel.owner === 'opponent' ? 'opponent' : 'you');
  const split = (picks: (InstanceId | DonClass | { option: string })[]) => {
    const ids = picks.filter((x): x is InstanceId => typeof x === 'string');
    const don = picks.length - ids.length;
    if (sel.bind) {
      f.b = { ...f.b, [sel.bind]: ids };
      f.n = { ...f.n, [sel.bind]: picks.length };
    }
    return { ids, don };
  };
  const g = take(f);
  if (Array.isArray(g)) return split(g);
  const cards = pool(c, { ...sel, from: zones.filter((z) => z !== 'donCostArea') as never }).filter(
    // A card that cannot be rested cannot pay a rest cost (rules-digest 57); an opponent's card
    // rested as a cost is rested by the payer's effect (OP-07 wave G3, QA-OP07 Q33).
    (id) =>
      !d.card(id).rested &&
      (role !== 'cost' || !restCostBlocked(dvOf(c, id), d.card(id).owner, f.controller)),
  );
  const don = withDon
    ? Math.max(0, d.ro(donOwner).donActive - (donOwner === f.controller ? reserve : 0))
    : 0;
  const total = cards.length + don;
  const pk = sel.pick;
  const exact = !!pk && 'exactly' in pk;
  const want = !pk ? total : 'exactly' in pk ? pk.exactly : 'upTo' in pk ? pk.upTo : total;
  const max = Math.min(want, total);
  if (max === 0) return split([]);
  if (exact && total <= want) {
    return split([
      ...cards,
      ...Array.from({ length: don }, () => ({ from: 'costActive' }) as DonClass),
    ]);
  }
  const dec: Omit<DecisionState, 'purpose' | 'source'> = {
    kind: 'choose',
    player: rel(c, sel.chooser ?? 'you'),
    prompt: `${nameOf(d, f)}: rest ${exact ? max : `up to ${want}`} ${describe(sel, true)}.`,
    min: exact ? max : 0,
    max,
    candidates: [...cards, ...(don > 0 ? [{ from: 'costActive' } as DonClass] : [])],
    picked: [],
    role,
  };
  if (don > 0) dec.counts = [...cards.map(() => 1), don];
  return ask(d, f, dec);
}

/** CR 8-3-1-3-1: a cost that cannot be paid in full: the effect does not resolve. */
function anomaly(d: Draft, f: EffectFrame, what: string): Out {
  d.emit({ type: 'Anomaly', what: `cost ${what} could not be paid`, card: f.cardId });
  return 'stop';
}

/**
 * Return `n` DON!! from the controller's field to the DON!! deck, chosen by location class (E-D4).
 * `reserve` active cost-area DON!! stay for later costs (the lookahead of E-D6). When only one
 * class can supply them, or every DON!! must go, nothing is asked.
 */
function returnDon(
  d: Draft,
  f: EffectFrame,
  n: number,
  reserve: number,
  role: 'cost' | 'target',
  /** Only active cost-area DON!! may go ("return 2 of your active DON!! cards", G9). */
  activeOnly = false,
  /**
   * The player who returns them and chooses which (G27: "your opponent returns 1 DON!!"). With
   * `asMany`, an effect that cannot return all n returns what there is; a cost never does.
   */
  who: PlayerId = f.controller,
  asMany = false,
  /** `n` is the least: the player chooses how many to return, up to every DON!! they may (G42). */
  atLeast = false,
  /**
   * The costs of the same ability still to pay after this one (E-D6, review m6b-P-rest R1): only
   * the ways of returning that leave them payable are offered (a given DON!! may be what makes a
   * Character qualify for the next cost).
   */
  later: readonly Cost[] = [],
): Out {
  if (n <= 0) return 'next';
  const p = who;
  if (atLeast && f.tmp?.ret === undefined) {
    // "Return 1 or more DON!!" (G42): how many first, fewest first (a cost: the default is the least
    // that pays it), then which. A single possible number is not asked.
    const ps = d.ro(p);
    let total = ps.donActive - reserve + ps.donRested;
    for (const id of [ps.leader, ...ps.characters]) total += d.card(id).don;
    if (total < n) return anomaly(d, f, 'DON!! −');
    if (total === n) f.tmp = { ...f.tmp, ret: n };
    else {
      const got = take(f);
      if (!Array.isArray(got)) {
        const counts = Array.from({ length: total - n + 1 }, (_, j) => n + j);
        return ask(d, f, {
          kind: 'choose',
          player: p,
          prompt: `${nameOf(d, f)}: how many DON!! cards will you return to your DON!! deck (${n} or more)?`,
          min: 1,
          max: 1,
          candidates: counts.map((j) => ({ option: String(j) })) as never,
          picked: [],
          role: 'mode',
          options: counts.map((j) => ({ id: String(j), label: `${j} DON!!` })),
        });
      }
      const k = Number((got[0] as { option: string }).option);
      f.tmp = { ...f.tmp, ret: Math.min(total, Math.max(n, k)) };
    }
  }
  if (atLeast) n = f.tmp!.ret!;
  const g = take(f);
  let picks: DonClass[];
  if (Array.isArray(g)) {
    picks = g as DonClass[];
  } else {
    const { classes, counts } = donClasses(d.s, p, reserve, activeOnly);
    const total = counts.reduce((a, b) => a + b, 0);
    if (total < n && !asMany) return anomaly(d, f, 'DON!! −');
    if (total === 0) return 'next';
    const need = Math.min(n, total);
    // The ways that keep the later costs payable, when not every way does (`payable` agrees).
    const fit =
      role === 'cost' && p === f.controller && later.length > 0 && classes.length > 1
        ? donReturnFits(ctxOf(d, f), classes, counts, need, later)
        : null;
    if (fit && fit.fits.length === 0) return anomaly(d, f, 'DON!! −');
    const only = fit && !fit.all && fit.fits.length === 1 ? fit.fits[0]! : null;
    if (only) {
      picks = [];
      classes.forEach((cl, i) => {
        for (let j = 0; j < only[i]!; j++) picks.push(cl);
      });
    } else if (classes.length === 1 || total === need) {
      picks = [];
      classes.forEach((cl, i) => {
        for (let j = 0; j < counts[i]! && picks.length < need; j++) picks.push(cl);
      });
    } else {
      return ask(d, f, {
        ...(fit && !fit.all ? { fits: fit.fits } : {}),
        kind: 'choose',
        player: p,
        prompt: `${nameOf(d, f)}: choose ${need} DON!! to return to your DON!! deck.`,
        min: need,
        max: need,
        candidates: classes,
        counts,
        picked: [],
        role,
      });
    }
  }
  const ps = d.pl(p);
  for (const cl of picks) {
    if (cl.from === 'costActive') ps.donActive -= 1;
    else if (cl.from === 'costRested') ps.donRested -= 1;
    else d.wcard(cl.card).don -= 1;
  }
  ps.donDeck += picks.length;
  d.emit({ type: 'DonReturned', player: p, count: picks.length, to: 'donDeck' });
  if (asMany && picks.length > 0) f.acted = true;
  // "When a DON!! card on your field is returned to your DON!! deck" (OP17-062).
  fireDonReturned(d, p, picks.length, f.controller);
  return 'next';
}

/**
 * "Return N total of your currently given DON!! cards to your cost area rested" (G70): the player
 * chooses which cards give them up and how many each (the DON!! of a card are not told apart, so
 * the choice is a count per card, as for DON!! −N). They stay on the field, rested: not a return
 * to the DON!! deck, so no `donReturned` watcher fires. One choice only when it is a choice.
 */
function returnGivenDon(d: Draft, f: EffectFrame, n: number): Out {
  const p = f.controller;
  const g = take(f);
  let picks: DonClass[];
  if (Array.isArray(g)) picks = g as DonClass[];
  else {
    const ps = d.ro(p);
    const classes: DonClass[] = [];
    const counts: number[] = [];
    for (const id of [ps.leader, ...ps.characters].slice().sort()) {
      if (d.card(id).don > 0) {
        classes.push({ from: 'given', card: id });
        counts.push(d.card(id).don);
      }
    }
    const total = counts.reduce((a, b) => a + b, 0);
    if (total < n) return anomaly(d, f, 'returnGivenDon');
    if (classes.length === 1 || total === n) {
      picks = [];
      classes.forEach((cl, i) => {
        for (let j = 0; j < counts[i]! && picks.length < n; j++) picks.push(cl);
      });
    } else {
      return ask(d, f, {
        kind: 'choose',
        player: p,
        prompt: `${nameOf(d, f)}: choose ${n} given DON!! to return to your cost area rested.`,
        min: n,
        max: n,
        candidates: classes,
        counts,
        picked: [],
        role: 'cost',
      });
    }
  }
  const by = new Map<InstanceId, number>();
  for (const cl of picks) if (cl.from === 'given') by.set(cl.card, (by.get(cl.card) ?? 0) + 1);
  for (const [id, k] of by) {
    d.wcard(id).don -= k;
    d.pl(p).donRested += k;
    d.emit({ type: 'DonReturned', player: p, count: k, to: 'costRested', from: id });
  }
  return 'next';
}

// ---------------------------------------------------------------------------------------------
// Actions (effect-dsl §4.6)
// ---------------------------------------------------------------------------------------------

function duration(d: Draft, f: EffectFrame, du: DslDuration): Duration {
  switch (du) {
    case 'battle':
      return { kind: 'battle' };
    case 'thisTurn':
      return { kind: 'thisTurn', turn: d.s.turn };
    case 'untilEndOfOpponentsNextTurn':
      // RL-11: on the opponent's own turn that turn's End Phase is "the opponent's next".
      return {
        kind: 'untilEndOfOpponentsNextEndPhase',
        player: f.controller,
        after: d.s.active === f.controller ? d.s.turn : d.s.turn - 1,
      };
    case 'untilStartOfYourNextTurn':
      return { kind: 'untilStartOfNextTurn', player: f.controller };
    case 'untilEndOfYourNextTurn':
      // OP-07 wave G1: the End Phase of the controller's next turn; on the opponent's turn that is
      // the next turn (QA-OP07 Q5), on the controller's own a later one. Read by whose turn it is,
      // not counted, so an extra turn is "your next turn" (OP-05 wave G6).
      return { kind: 'untilEndOfPlayersNextTurn', player: f.controller, after: d.s.turn };
  }
}

const FIELD = new Set(['leader', 'characters', 'stage']);

function action(d: Draft, f: EffectFrame, a: EffectAction): Out {
  const c = ctxOf(d, f);
  const you = f.controller;
  if ('draw' in a) {
    if (a.upTo) return unsupported(d, f, 'draw up to');
    const who = rel(c, a.player ?? 'you');
    // "You cannot draw cards using your own effects" (OP12-099) stops a draw the player's effect
    // makes for themselves; a rule draw (the Draw Phase) is not an effect.
    if (who === you && cannotDrawByEffect(d.s, you)) return 'next';
    draw(d, who, num(c, a.draw));
    return 'next';
  }
  if ('mill' in a) {
    // "Trash N cards from the top of your (opponent's) deck" (G4): as many as the deck holds, face
    // up. The cards leave one at a time, so a deck emptied by it is a defeat at once (RL-26,
    // CR 9-1-2): milling does not wait for a later draw. The cost form needs all N (CR 8-3-1-3).
    const who = rel(c, a.mill.player);
    const k = Math.min(Math.max(0, num(c, a.mill.n)), d.ro(who).deck.length);
    for (let i = 0; i < k; i++)
      moveCard(d, d.ro(who).deck[0]!, 'trash', { revealed: true, extra: { reason: 'effect' } });
    if (k > 0) f.acted = true;
    return 'next';
  }
  if ('trashFromHand' in a) {
    const ids = select(d, f, a.trashFromHand, { role: 'target', verb: 'trash' });
    if (ids === WAIT) return WAIT;
    const held = heldOf(d, ids);
    for (const id of ids) moveCard(d, id, 'trash', { revealed: true, extra: { reason: 'effect' } });
    handTrashed(d, f, held, false);
    if (ids.length) f.acted = true;
    return 'next';
  }
  if ('lookAtTop' in a) return lookAtTop(d, f, a.lookAtTop);
  if ('chooseNumber' in a) {
    // "Choose a cost" (G44): a number decision for the controller, announced to both players.
    const { min, max, bind: name } = a.chooseNumber;
    const got = take(f);
    if (!Array.isArray(got)) {
      const nums = Array.from({ length: max - min + 1 }, (_, j) => min + j);
      return ask(d, f, {
        kind: 'choose',
        player: you,
        prompt: `${nameOf(d, f)}: choose a cost (${min} to ${max}).`,
        min: 1,
        max: 1,
        candidates: nums.map((j) => ({ option: String(j) })) as never,
        picked: [],
        role: 'mode',
        options: nums.map((j) => ({ id: String(j), label: String(j) })),
      });
    }
    const n = Math.min(max, Math.max(min, Number((got[0] as { option: string }).option)));
    f.n = { ...f.n, [name]: n };
    d.emit({
      type: 'ModeChosen',
      instance: f.card,
      card: f.cardId,
      mode: n,
      label: `Chose ${n}`,
      player: you,
    });
    return 'next';
  }
  if ('reveal' in a) {
    const fromLife = a.reveal.from === 'lifeTop';
    // The opponent's deck top (G44) is shown to both players and stays where it is.
    const holder = a.reveal.player === 'opponent' ? other(you) : you;
    const top = fromLife ? d.ro(holder).life[0] : d.ro(holder).deck[0];
    if (top === undefined) {
      f.b = { ...f.b, [a.reveal.bind]: [] };
      return 'next';
    }
    // A fresh key: the reveal handle never links to an earlier sighting of this card.
    d.wcard(top).key = d.newKey();
    d.emit({
      type: 'CardRevealed',
      instance: top,
      card: d.card(top).card,
      player: you,
      from: fromLife ? 'life' : 'deck',
      reason: 'effect',
      ...(holder !== you ? { owner: holder } : {}),
    });
    markKnown(d, top, ['p1', 'p2']);
    f.b = { ...f.b, [a.reveal.bind]: [top] };
    return 'next';
  }
  if ('move' in a) return move(d, f, a.move.what, a.move.to);
  if ('play' in a) {
    // "Play this card" (`from: 'self'`) plays the source from the place its text names: a [Trigger]
    // card is in the `resolving` slot, an [On K.O.] card in the trash. A cost that moved the card
    // elsewhere (the deck bottom, the hand) leaves nothing to play (BACKLOG OP-15, found on OP15-080).
    const zonesOf = Array.isArray(a.play.what.from) ? a.play.what.from : [a.play.what.from];
    // "Your opponent plays ..." (G51): their card from their hand, chosen by them, put on their field.
    const player = a.play.player === 'opponent' ? other(you) : you;
    const selfZone =
      abilityOf(d.s, f.cardId, f.ability)?.kind === 'trigger' ? 'resolving' : 'trash';
    const ids = select(d, f, a.play.what, {
      role: 'target',
      verb: 'play',
      // Only Characters and Stages are played; Events are activated (CR 2-7-3). A card an effect
      // bars you from playing ("you cannot play Character cards with a base cost of 5 or more")
      // cannot be chosen.
      restrict: (id) => {
        const cat = d.s.defs[d.card(id).card]!.category;
        if (zonesOf.includes('self') && d.card(id).zone !== selfZone) return false;
        // "This card in your hand cannot be played by effects" (G63).
        if (d.card(id).zone === 'hand' && dvOf(c, id).noEffectPlay) return false;
        return (cat === 'Character' || cat === 'Stage') && !playBlocked(d.s, player, id, true);
      },
    });
    if (ids === WAIT) return WAIT;
    // Several cards played by one effect: their [On Play]s activate as one event, so the
    // player orders them (M4a-04), whatever order the cards are placed in.
    const batch = ids.length > 1 ? d.s.nextMod++ : undefined;
    if (ids.length) f.acted = true;
    for (const id of ids.slice().reverse()) {
      const pf: Frame = {
        f: 'play',
        card: id,
        player,
        step: 'pay',
        free: true,
        via: viaOf(d, f),
      };
      if (batch !== undefined) pf.batch = batch;
      if (a.play.rested) pf.rested = true;
      push(d, pf);
    }
    return 'next';
  }
  if ('ko' in a) {
    // The K.O. frames have run: "If you do" holds only if at least one chosen card was K.O.'d. A
    // card that "cannot be K.O.'d", whose K.O. was replaced, or that already left was not, and an
    // accepted "you may" around the K.O. no longer counts (`notDone`, as for Life to hand).
    if (f.ph === KO_PUSHED) {
      if (f.tmp?.koed) f.acted = true;
      else notDone(d, f);
      return 'next';
    }
    const ids = select(d, f, a.ko, { role: 'target', verb: 'K.O.' });
    if (ids === WAIT) return WAIT;
    if (ids.length === 0) return 'next';
    const group = ids.length > 1 ? d.s.nextMod++ : undefined;
    // The token is this frame's place on the stack: it stays put while the K.O.s run above it,
    // and drawing no id keeps every other game's ids as they were.
    const tok = d.stack().indexOf(f);
    for (const id of ids.slice().reverse())
      pushKo(d, id, { kind: 'effect', by: you }, group, f.left?.id ?? f.card, f.left, tok);
    f.ph = KO_PUSHED;
    f.tmp = { ...f.tmp, koTok: tok };
    return 'jump';
  }
  if ('rest' in a) {
    const zones = Array.isArray(a.rest.from) ? a.rest.from : [a.rest.from];
    if (zones.includes('donCostArea')) {
      // Cards and DON!! together; DON!! rest by class (E-D4). Only active DON!! can be rested.
      const got = selectRest(d, f, a.rest, 'target');
      if (got === WAIT) return WAIT;
      for (const id of got.ids) if (FIELD.has(d.card(id).zone)) rest(d, id, 'effect', you, f.card);
      if (got.don > 0) {
        const p = rel(c, a.rest.owner === 'opponent' ? 'opponent' : 'you');
        const k = Math.min(got.don, d.ro(p).donActive);
        if (k > 0) payDon(d, p, k);
      }
      return 'next';
    }
    const ids = select(d, f, a.rest, { role: 'target', verb: 'rest' });
    if (ids === WAIT) return WAIT;
    // A card that has a replacement for being rested by this effect goes through a `rest` frame,
    // which offers it (G37); every other card is rested at once.
    const held: InstanceId[] = [];
    for (const id of ids) {
      if (!FIELD.has(d.card(id).zone)) continue;
      const cd = d.card(id);
      if (
        !cd.rested &&
        !restBlocked(dvOf(c, id), cd.owner, 'effect', you) &&
        collectReplacements(d.s, id, 'rest', { kind: 'effect', by: you }, [], f.card).length > 0
      ) {
        held.push(id);
        f.acted = true;
      } else if (rest(d, id, 'effect', you, f.card)) f.acted = true;
    }
    for (const id of held.slice().reverse())
      push(d, { f: 'rest', card: id, by: you, source: f.card, considered: [] });
    return 'next';
  }
  if (
    'skipRefresh' in a &&
    (Array.isArray(a.skipRefresh.from) ? a.skipRefresh.from : [a.skipRefresh.from]).includes(
      'donCostArea',
    )
  ) {
    // "Up to 1 of your opponent's rested DON!! cards will not become active in your opponent's next
    // Refresh Phase" (G48): DON!! are interchangeable, so "up to N" holds as many as there are
    // (E-D4); the count is read now and kept as a modifier on that player's Leader.
    const p = rel(c, a.skipRefresh.owner === 'you' ? 'you' : 'opponent');
    const pk = a.skipRefresh.pick;
    const n = pk && ('upTo' in pk || 'exactly' in pk) ? ('upTo' in pk ? pk.upTo : pk.exactly) : 0;
    const k = Math.min(n, d.ro(p).donRested);
    if (k <= 0) return 'next';
    f.acted = true;
    addModifier(d, {
      kind: 'skipRefreshDon',
      target: d.ro(p).leader,
      amount: k,
      duration: { kind: 'afterRefresh', player: p },
      controller: you,
      source: f.card,
    });
    return 'next';
  }
  if ('skipRefresh' in a) {
    const ids = select(d, f, a.skipRefresh, { role: 'target', verb: 'choose' });
    if (ids === WAIT) return WAIT;
    for (const id of ids) {
      if (!FIELD.has(d.card(id).zone)) continue;
      addModifier(d, {
        kind: 'skipRefresh',
        target: id,
        amount: 0,
        duration: { kind: 'afterRefresh', player: d.card(id).owner },
        controller: you,
        source: f.card,
      });
    }
    return 'next';
  }
  if ('cost' in a) {
    if (a.cost.duration === 'battle' && !d.s.battle) return 'next'; // see `restrict` below
    const ids = select(d, f, a.cost.target, { role: 'target', verb: 'choose' });
    if (ids === WAIT) return WAIT;
    const du = duration(d, f, a.cost.duration);
    for (const id of ids)
      if (FIELD.has(d.card(id).zone))
        addModifier(d, {
          kind: 'cost',
          target: id,
          // Read once per target: "for every DON!! card given to that Character" (G34).
          amount: num({ ...c, target: id }, a.cost.amount),
          duration: du,
          controller: you,
          source: f.card,
        });
    return 'next';
  }
  if ('setCost' in a) {
    // "Set the cost of up to 1 of your opponent's Characters ... to 0 during this turn" (OP-03 wave
    // G3, OP03-091): a base-stage set; the `cost` changes still apply over it (QA-OP03 Q37).
    const ids = select(d, f, a.setCost.target, { role: 'target', verb: 'choose' });
    if (ids === WAIT) return WAIT;
    const du = duration(d, f, a.setCost.duration);
    for (const id of ids)
      if (FIELD.has(d.card(id).zone))
        addModifier(d, {
          kind: 'baseCost',
          target: id,
          amount: num({ ...c, target: id }, a.setCost.value),
          duration: du,
          controller: you,
          source: f.card,
        });
    return 'next';
  }
  if ('playCost' in a) {
    // "The next time you play [Trafalgar Law] ... from your hand during this turn, the cost will be
    // reduced by 2": a one-shot change on the Leader, spent by the play it applies to (E-Q2).
    addModifier(d, {
      kind: 'playCost',
      target: d.ro(you).leader,
      amount: a.playCost.amount,
      filter: a.playCost.next,
      uses: a.playCost.uses,
      duration: { kind: 'thisTurn', turn: d.s.turn },
      controller: you,
      source: f.card,
    });
    return 'next';
  }
  if ('giveDon' in a) return giveDon(d, f, a.giveDon);
  if ('damage' in a) {
    // "You take N damage" / "deal N damage to your opponent" (G36): the same damage frame as a
    // battle hit, so the top Life card goes to the hand unless its [Trigger] is activated, and 0
    // Life defeats (RL-22). The effect resumes when the frame is done.
    const who = rel(c, a.damage.player);
    const n = Math.max(0, num(c, a.damage.n));
    if (n > 0) {
      d.emit({ type: 'DamageDealt', player: who, amount: n, by: you, effect: true });
      push(d, {
        f: 'damage',
        player: who,
        remaining: n,
        banish: false,
        battle: false,
        by: you,
        pending: null,
      });
      f.acted = true;
    }
    return 'next';
  }
  if ('extraTurn' in a) {
    // "Take an extra turn after this one" (OP-05 wave G6, OP05-119): owed now, taken when this turn
    // ends (flow.ts `endPass`).
    const x = d.s.extra ?? {
      owed: [],
      turns: { p1: turnsOf(d.s, 'p1'), p2: turnsOf(d.s, 'p2') },
      current: false,
    };
    d.s.extra = { ...x, owed: [...x.owed, you] };
    d.emit({ type: 'ExtraTurnGranted', player: you, instance: f.card });
    return 'next';
  }
  if ('winGame' in a) {
    // "You win the game" (G35): at once, ahead of any defeat not yet processed (M6b-Q50).
    endGame(d, { winner: you, reason: 'card effect' });
    return 'next';
  }
  if ('swapBasePower' in a) {
    // "Select 2 ... Swap their base power" (G33): `a`, then `b` (never the same card), then each
    // takes the other's base power as it is now.
    const sw = a.swapBasePower;
    if (sw.duration === 'battle' && !d.s.battle) return 'next';
    if (f.ph !== 1) {
      const first = select(d, f, sw.a, { role: 'target', verb: 'choose' });
      if (first === WAIT) return WAIT;
      if (first.length === 0) return 'next';
      f.tmp = { ...f.tmp, sel: first };
      f.ph = 1;
    }
    const ida = f.tmp?.sel?.[0];
    if (ida === undefined) return 'next';
    const second = select(d, f, sw.b, {
      role: 'target',
      verb: 'choose',
      restrict: (id) => id !== ida,
    });
    if (second === WAIT) return WAIT;
    const idb = second[0];
    if (idb === undefined || !FIELD.has(d.card(ida).zone) || !FIELD.has(d.card(idb).zone))
      return 'next';
    const pa = dvOf(c, ida).basePower;
    const pb = dvOf(c, idb).basePower;
    if (pa === null || pb === null) return 'next';
    const du = duration(d, f, sw.duration);
    const base = { duration: du, controller: you, source: f.card, kind: 'basePower' } as const;
    addModifier(d, { ...base, target: ida, amount: pb });
    addModifier(d, { ...base, target: idb, amount: pa });
    f.acted = true;
    return 'next';
  }
  if ('canAttackActive' in a) {
    // "Can also attack active Characters during this turn" (G32).
    const ids = select(d, f, a.canAttackActive.target, { role: 'target', verb: 'choose' });
    if (ids === WAIT) return WAIT;
    const du = duration(d, f, a.canAttackActive.duration);
    for (const id of ids)
      if (FIELD.has(d.card(id).zone)) {
        addModifier(d, {
          kind: 'attackActive',
          target: id,
          amount: 0,
          duration: du,
          controller: you,
          source: f.card,
        });
        f.acted = true;
      }
    return 'next';
  }
  if ('addReplacement' in a) {
    // A replacement the effect creates for the rest of the turn (D6): kept in a modifier on the
    // controller's Leader, read by `collectReplacements` like a printed one (ability `mod-<id>`).
    const r = a.addReplacement;
    const id = d.s.nextMod;
    // The cards it covers are the ones that match now (LF-R1): a Character played later is not.
    const rp = r.replaces;
    const sel =
      'ko' in rp ? rp.ko : 'leaveField' in rp ? rp.leaveField : 'rest' in rp ? rp.rest : null;
    const covers = sel ? pool(ctxOf(d, f), sel) : undefined;
    addModifier(d, {
      kind: 'replacement',
      ...(covers ? { covers } : {}),
      target: d.ro(you).leader,
      amount: 0,
      duration: duration(d, f, r.duration),
      controller: you,
      source: f.card,
      ab: {
        id: `mod-${id}`,
        kind: 'replacement',
        replaces: r.replaces,
        optional: r.optional,
        instead: r.instead,
      } as Ability,
    });
    return 'next';
  }
  if ('turnLifeFaceDown' in a) {
    // "Turn all of your Life cards face-down" (G41): the face-up ones turn, the rest stay as they
    // are; with none face-up nothing happens (no event, and "if you do" reads it as not done).
    const ids = d.ro(you).life.filter((id) => d.card(id).faceUp);
    if (ids.length === 0) return 'next';
    f.acted = true;
    turnFaceDown(d, ids, you);
    return 'next';
  }
  if ('trashLife' in a) {
    // "Trash all of your face-up Life cards" (ST-10-14 wave G6): not damage, no [Trigger]; the
    // face-down cards stay in their order. One Life move (`lifeRemoved`) per card.
    const ids = d.ro(you).life.filter((id) => d.card(id).faceUp);
    if (ids.length) f.acted = true;
    for (const id of ids) moveCard(d, id, 'trash', { revealed: true, extra: { reason: 'effect' } });
    return 'next';
  }
  if ('shuffleDeck' in a) {
    // "Then, shuffle your deck" (G7): seeded, and it ends what either player knew of the order.
    shuffleDeck(d, you);
    return 'next';
  }
  if ('revealHand' in a) {
    // "Your opponent reveals their hand" (OP-07 wave G2): each card is shown to both players (the
    // owner already sees it) and the controller knows it where it is until it moves (`known`). A
    // card drawn later is not among them (QA-OP07 Q22).
    const holder = other(you);
    // In card id order: the order of the hand (when each card came) is not shown (ADR 0005).
    const ids = [...d.ro(holder).hand].sort((x, y) => {
      const a = d.card(x).card;
      const b = d.card(y).card;
      return a < b ? -1 : a > b ? 1 : x < y ? -1 : x > y ? 1 : 0;
    });
    for (const id of ids)
      d.emit({
        type: 'CardRevealed',
        instance: id,
        card: d.card(id).card,
        player: you,
        from: 'hand',
        reason: 'effect',
        owner: holder,
      });
    if (ids.length) {
      markKnown(d, ids, [you]);
      f.acted = true;
    }
    return 'next';
  }
  if ('trashLifeUntil' in a) {
    // "Trash cards from the top of your Life cards until you have 1 Life card.
    while (d.ro(you).life.length > a.trashLifeUntil)
      moveCard(d, d.ro(you).life[0]!, 'trash', { revealed: true, extra: { reason: 'life' } });
    return 'next';
  }
  if ('setActive' in a) {
    const sel = a.setActive;
    const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
    if (zones.includes('donCostArea')) {
      // DON!! are interchangeable within a class (E-D4): "set up to N active" sets as many as it can.
      const p = rel(c, sel.owner === 'opponent' ? 'opponent' : 'you');
      // "You cannot set DON!! cards as active using Character effects" (G21): a Character's effect
      // sets none of that player's DON!!; Leader, Stage and Event effects still do.
      if (cannotSetDonByCharacter(d.s, p) && d.s.defs[f.cardId]?.category === 'Character')
        return 'next';
      const upTo = sel.pick && 'upTo' in sel.pick;
      const want =
        sel.pick && 'upTo' in sel.pick
          ? sel.pick.upTo
          : sel.pick && 'exactly' in sel.pick
            ? sel.pick.exactly
            : 99;
      let k = Math.min(want, d.ro(p).donRested);
      if (upTo && k > 0) {
        // "Set up to N" sets any number from 0 to N (CR 4-8-1, OP14-R2): a count is asked, most
        // first, as for `addDon` (E-Q11 revisit). Fewer is better when rested DON!! are wanted
        // (OP07-023, OP13-001, "give rested DON!!"). A range of one value (nothing to set) is not asked.
        const got = take(f);
        if (!Array.isArray(got)) {
          const counts = Array.from({ length: k + 1 }, (_, j) => k - j);
          return ask(d, f, {
            kind: 'choose',
            player: you,
            prompt: `${nameOf(d, f)}: how many DON!! cards will you set as active (up to ${k})?`,
            min: 1,
            max: 1,
            candidates: counts.map((j) => ({ option: String(j) })) as never,
            picked: [],
            role: 'mode',
            options: counts.map((j) => ({
              id: String(j),
              label: j === 0 ? 'None' : `${j} DON!!`,
            })),
          });
        }
        k = Math.min(k, Math.max(0, Number((got[0] as { option: string }).option)));
      }
      if (k > 0) {
        const ps = d.pl(p);
        ps.donRested -= k;
        ps.donActive += k;
        d.emit({ type: 'SetActive', player: p, don: k });
      }
      return 'next';
    }
    const ids = select(d, f, sel, { role: 'target', verb: 'set active' });
    if (ids === WAIT) return WAIT;
    for (const id of ids) if (setActive(d, id)) f.acted = true;
    return 'next';
  }
  if ('power' in a || 'setBasePower' in a || 'grant' in a || 'negate' in a || 'restrict' in a) {
    const spec =
      'power' in a
        ? a.power
        : 'setBasePower' in a
          ? a.setBasePower
          : 'grant' in a
            ? a.grant
            : 'negate' in a
              ? a.negate
              : a.restrict;
    // "During this battle" with no battle going on (a [Counter] effect activated from a [Trigger]
    // by effect damage, G5) has nothing to last through: it does nothing, and nothing is chosen.
    // Before the player branch too (review m6b-P-rest R3), or a player lock would bar the next battle.
    if (spec.duration === 'battle' && !d.s.battle) return 'next';
    if (typeof spec.target === 'string') {
      // A restriction on a player is a modifier on their Leader (see `playBlocked`).
      const what = (a as { restrict: { what: Restriction } }).restrict.what;
      const leader = d.ro(rel(c, spec.target)).leader;
      const base = {
        target: leader,
        duration: duration(d, f, spec.duration),
        controller: you,
        source: f.card,
      };
      if (what === 'cannotDrawByOwnEffects')
        addModifier(d, { ...base, kind: 'cannotDraw', amount: 0 });
      else if (what === 'cannotAddLifeToHandByOwnEffects')
        addModifier(d, { ...base, kind: 'cannotLifeToHand', amount: 0 });
      else if (what === 'onPlayNegated')
        // Held wave G4 (OP09-081): read by `onPlayNegated` where [On Play] effects activate.
        addModifier(d, { ...base, kind: 'onPlayNegated', amount: 0 });
      else if (typeof what === 'object' && 'cannotPlay' in what)
        addModifier(d, {
          ...base,
          kind: 'cannotPlay',
          amount: 0,
          filter: what.cannotPlay,
          ...(what.from ? { from: what.from } : {}),
        });
      else if (what === 'cannotActivateBlocker')
        // "Your opponent cannot activate [Blocker] during this turn" (P-rest wave G1, P-097): every
        // card of that player, the ones played later included, read in `check` for a block.
        addModifier(d, { ...base, kind: 'playerCannotBlock', amount: 0 });
      else if (typeof what === 'object' && 'cannotActivateBlocker' in what)
        // "Your opponent cannot activate a [Blocker] Character that has 5000 or more power" (Q-BLOCK,
        // owner 2026-12-21): the same player lock, for blockers matching the filter when they block.
        addModifier(d, {
          ...base,
          kind: 'playerCannotBlock',
          amount: 0,
          filter: what.cannotActivateBlocker,
        });
      else if (typeof what === 'object' && 'cannotSetDonActive' in what)
        addModifier(d, { ...base, kind: 'cannotSetDon', amount: 0 });
      else if (typeof what === 'object' && 'cannotAttackTarget' in what)
        // "You cannot attack a Leader during this turn" (OP-06 wave G3, OP06-026): every attacker
        // of that player, the ones played later included (QA-OP06 Q12), read in `checkAttack`.
        addModifier(d, {
          ...base,
          kind: 'playerCannotAttackTarget',
          amount: 0,
          filter: what.cannotAttackTarget,
        });
      else return unsupported(d, f, `restriction ${JSON.stringify(what)} on a player`);
      return 'next';
    }
    const ids = select(d, f, spec.target, { role: 'target', verb: 'choose' });
    if (ids === WAIT) return WAIT;
    const du = duration(d, f, spec.duration);
    for (const id of ids) {
      if (!FIELD.has(d.card(id).zone)) continue;
      const base = { target: id, duration: du, controller: you, source: f.card };
      if ('power' in a)
        addModifier(d, {
          ...base,
          kind: 'power',
          amount: num({ ...c, target: id }, a.power.amount),
        });
      else if ('setBasePower' in a)
        addModifier(d, { ...base, kind: 'basePower', amount: num(c, a.setBasePower.value) });
      else if ('grant' in a) {
        // A keyword and/or an attribute (G59), each its own modifier.
        if (a.grant.keyword)
          addModifier(d, { ...base, kind: 'grant', amount: 0, keyword: a.grant.keyword });
        if (a.grant.attribute)
          addModifier(d, {
            ...base,
            kind: 'grantAttribute',
            amount: 0,
            attribute: a.grant.attribute,
          });
      } else if ('negate' in a) addModifier(d, { ...base, kind: 'negate', amount: 0 });
      else {
        const what = (a as { restrict: { what: Restriction } }).restrict.what;
        if (typeof what === 'object' && 'attackCost' in what) {
          // "Cannot attack unless ... trashes 2 cards from their hand whenever they attack" (OP-08
          // wave G1): the price is an ability kept in the modifier (`mod-<id>`), paid by the
          // attacker's controller at each attack (`beginAttack`).
          const mid = d.s.nextMod;
          addModifier(d, {
            ...base,
            kind: 'attackCost',
            amount: what.attackCost.reduce(
              (n, k) =>
                n +
                ('trash' in k && k.trash.pick && 'exactly' in k.trash.pick
                  ? k.trash.pick.exactly
                  : 0),
              0,
            ),
            ab: {
              id: `mod-${mid}`,
              kind: 'activate',
              when: 'activateMain',
              cost: what.attackCost,
              effect: [],
            } as Ability,
          });
          continue;
        }
        const spec = restrictionMod(what);
        if (!spec) return unsupported(d, f, `restriction ${JSON.stringify(what)}`);
        addModifier(d, {
          ...base,
          kind: spec.kind,
          amount: 0,
          ...(spec.scope ? { scope: spec.scope } : {}),
          ...(spec.by ? { by: spec.by } : {}),
          ...(spec.filter ? { filter: spec.filter } : {}),
        });
      }
    }
    return 'next';
  }
  if ('addDon' in a) {
    // "Add N" adds exactly N (or what the DON!! deck holds). "Add up to N" (`upTo`) may add any
    // number from 0 to N (CR 4-8-1, QA-GR): a count is asked, most first, as `giveDon` does
    // (E-Q11, reopened by the OP-17 review). A multi-part add asks per part, in order.
    // `player: 'opponent'` (G51): the DON!! come from the opponent's DON!! deck onto their field.
    const who = a.player === 'opponent' ? other(you) : you;
    const ps = d.pl(who);
    for (let i = f.tmp?.add ?? 0; i < a.addDon.length; i++) {
      const part = a.addDon[i]!;
      let k = Math.min(part.n, ps.donDeck);
      if (part.upTo && k > 0) {
        const got = take(f);
        if (!Array.isArray(got)) {
          const counts = Array.from({ length: k + 1 }, (_, j) => k - j);
          return ask(d, f, {
            kind: 'choose',
            player: who,
            prompt: `${nameOf(d, f)}: how many ${part.state} DON!! cards will you add (up to ${k})?`,
            min: 1,
            max: 1,
            candidates: counts.map((j) => ({ option: String(j) })) as never,
            picked: [],
            role: 'mode',
            options: counts.map((j) => ({
              id: String(j),
              label: j === 0 ? 'None' : `${j} DON!!`,
            })),
          });
        }
        k = Math.min(k, Math.max(0, Number((got[0] as { option: string }).option)));
      }
      f.tmp = { ...f.tmp, add: i + 1 };
      if (k <= 0) continue;
      ps.donDeck -= k;
      if (part.state === 'active') ps.donActive += k;
      else ps.donRested += k;
      d.emit({
        type: 'DonPlaced',
        player: who,
        count: k,
        rested: part.state === 'rested',
        by: 'effect',
      });
    }
    return 'next';
  }
  if ('returnDon' in a && a.returnDon.player === 'opponent') {
    // "Your opponent returns N DON!! cards from their field to their DON!! deck" (G27): they choose
    // which and return as many as they have; `donReturned` fires for their watchers.
    const n = a.returnDon.n === 'toMatchOpponent' ? 0 : num(c, a.returnDon.n);
    return returnDon(d, f, n, 0, 'target', a.returnDon.from === 'active', other(you), true);
  }
  if ('returnDon' in a) {
    const n =
      a.returnDon.n === 'toMatchOpponent'
        ? Math.max(0, donField(d, you) - donField(d, other(you)))
        : num(c, a.returnDon.n);
    return returnDon(d, f, n, 0, 'target');
  }
  if ('activate' in a && a.activate.ability === 'trigger') {
    // The [Trigger] of a revealed card in your hand (G6, OP18-105): one card; its own conditions
    // and cost are read by its effect frame, as in a Life [Trigger] (OP17-076). The card stays
    // where it is unless the effect moves it.
    const id = pool(c, a.activate.of).find((x) => d.card(x).zone === 'hand');
    if (id === undefined) return 'next';
    const cardId = d.card(id).card;
    const trig = d.s.defs[cardId]!.abilities.find((x) => x.kind === 'trigger');
    if (!trig) return 'next';
    f.acted = true;
    d.emit({
      type: 'EffectActivated',
      player: you,
      instance: id,
      card: cardId,
      ability: trig.id,
      timing: 'trigger',
      keys: { instance: d.card(id).key },
    });
    pushEffect(d, id, cardId, trig, you, 'effect');
    return 'next';
  }
  if ('activate' in a && a.activate.of !== 'self') return activateEvent(d, f, a.activate.of);
  if ('activate' in a) {
    // "[Trigger] Activate this card's [Main] effect" (QA-OP03 OP03-074: its own costs are paid).
    const def = d.s.defs[f.cardId]!;
    if (a.activate.ability === 'onPlay') {
      // "Activate this card's [On Play] effect" (OP13-113): its conditions are checked when it
      // resolves and an optional cost is asked, as for any activation.
      // While `you`'s [On Play] effects are negated (held wave G4, QA-OP09 Q19) it does nothing.
      const onPlay = def.abilities.find((x) => x.kind === 'auto' && x.when.includes('onPlay'));
      if (onPlay && !onPlayNegated(d.s, you))
        pushEffect(d, f.card, f.cardId, onPlay, you, 'effect');
      return 'next';
    }
    if (a.activate.ability === 'onKO') {
      // "[Trigger] Activate this card's [On K.O.] effect" (G5): like [On Play], its conditions are
      // checked when it resolves and an optional or costed one is asked first.
      const onKO = def.abilities.find((x) => x.kind === 'auto' && x.when.includes('onKO'));
      if (onKO) pushEffect(d, f.card, f.cardId, onKO, you, 'effect');
      return 'next';
    }
    // "Activate this card's [Counter] effect" (G5) and "[Main]": the effect's own activation cost
    // must still be paid (rules-digest 105), so an unpayable one does not activate. A cost paid
    // from a hidden zone is asked anyway, accept unavailable, so the pause leaks nothing.
    const timing = a.activate.ability === 'counter' ? 'counter' : 'main';
    const own = def.abilities.find((x) => hasTiming(x, timing));
    if (own && own.kind === 'activate' && (payable(c, own.cost) || costIsSecret(own.cost)))
      pushEffect(d, f.card, f.cardId, own, you, 'effect');
    return 'next';
  }
  if ('lookAtLife' in a) return lookAtLife(d, f, a.lookAtLife);
  if ('moveDon' in a) {
    // "Give up to 1 of your currently given DON!! cards to 1 of your Characters" (G65): the source
    // card is chosen first (one that has DON!! given), then the card that receives them.
    const md = a.moveDon;
    if (f.ph !== 1) {
      const first = select(d, f, md.from, {
        role: 'target',
        verb: 'take DON!! from',
        restrict: (id) => FIELD.has(d.card(id).zone) && d.card(id).don > 0,
      });
      if (first === WAIT) return WAIT;
      if (first.length === 0) return 'next';
      f.tmp = { ...f.tmp, sel: first };
      f.ph = 1;
    }
    const from = f.tmp?.sel?.[0];
    if (from === undefined) return 'next';
    const second = select(d, f, md.to, {
      role: 'target',
      verb: 'give DON!! to',
      restrict: (id) => id !== from,
    });
    if (second === WAIT) return WAIT;
    const to = second[0];
    if (to === undefined || !FIELD.has(d.card(from).zone) || !FIELD.has(d.card(to).zone))
      return 'next';
    const k = Math.min(md.n, d.card(from).don);
    if (k <= 0) return 'next';
    d.wcard(from).don -= k;
    d.wcard(to).don += k;
    f.acted = true;
    d.emit({
      type: 'DonMoved',
      player: you,
      from,
      target: to,
      count: k,
      card: d.card(to).card,
      fromCard: d.card(from).card,
    });
    // The receiving card is "given" the DON!! moved to it (OP-02 wave G1, reading R2).
    hooks.donGiven?.(d, to, k);
    return 'next';
  }
  if ('redirectAttack' in a) {
    // "Change the attack target to the selected card" (D3): an opponent's attack, before the Damage
    // Step. The new target is chosen among your Leader and Characters, whatever their state (QA-EB01
    // EB01-029); an effect may redirect an [Unblockable] attack (QA-ST29 ST29-016). After a block
    // the target still changes (owner, EB-01.12, 2026-12-21): the blocker stays rested and the
    // block stays made (`blocker`), and the new target cannot block (the Block Step has passed).
    const b = d.s.battle;
    if (
      !b ||
      b.attackerOwner === you ||
      ['damage', 'damageEnd', 'end', 'endExpire'].includes(b.step)
    )
      return 'next';
    const ids = select(d, f, a.redirectAttack.to, {
      role: 'target',
      verb: 'make the new target of the attack',
      restrict: (id) =>
        (d.card(id).zone === 'leader' || d.card(id).zone === 'characters') &&
        d.card(id).owner === you,
    });
    if (ids === WAIT) return WAIT;
    const id = ids[0];
    const now = d.s.battle;
    if (id === undefined || !now || id === now.target) return 'next';
    d.s.battle = { ...now, target: id, keys: { ...now.keys, target: d.card(id).key } };
    f.acted = true;
    d.emit({
      type: 'AttackRedirected',
      attacker: now.attacker,
      target: id,
      player: you,
      card: d.card(id).card,
    });
    return 'next';
  }
  if ('select' in a) {
    const ids = select(d, f, a.select, { role: 'target', verb: 'choose' });
    return ids === WAIT ? WAIT : 'next';
  }
  return unsupported(d, f, `action ${Object.keys(a)[0]}`);
}

/**
 * A shape the runtime does not implement: `validateScript` rejects these, so reaching one is a
 * bug. It emits an `Anomaly` (the property tests fail on any) and skips the step (M4a-07).
 */
function unsupported(d: Draft, f: EffectFrame, what: string): Out {
  d.emit({ type: 'Anomaly', what: `not implemented: ${what}`, card: f.cardId });
  return 'next';
}

function donField(d: Draft, p: PlayerId): number {
  const ps = d.ro(p);
  let n = ps.donActive + ps.donRested;
  for (const id of [ps.leader, ...ps.characters]) n += d.card(id).don;
  return n;
}

/**
 * "Give up to N rested DON!! cards to ...". The DON!! come from the cost area (rested or active as
 * the card says) and stay with the card until the next Refresh (CR 6-2-3). "Up to" allows any
 * number from 0 to N (ST01-011 Q&A, QA-GR, CR 4-8-1), asked with decisions the app already draws:
 * with more than one DON!! available a mode choice of the count (0 to N), then the target; with
 * one, the target choice itself may end with `done` (give none). With `each`, every target in the
 * selector gets up to N; when there are fewer DON!! than targets the player picks which targets.
 */
function giveDon(
  d: Draft,
  f: EffectFrame,
  g: Extract<EffectAction, { giveDon: unknown }>['giveDon'],
): Out {
  const you = f.controller;
  const c = ctxOf(d, f);
  const key = g.state === 'rested' ? 'donRested' : 'donActive';
  // Whose DON!! go (G20): the opponent's, to the opponent's own card, with `from: 'opponent'`. With
  // `state: 'any'` the giver picks how many of them are active ones, the rest are rested.
  const donor = g.from === 'opponent' ? other(you) : you;
  const any = g.state === 'any';
  const have = (): number =>
    any ? d.ro(donor).donActive + d.ro(donor).donRested : d.ro(donor)[key];
  const per = num(c, g.n);
  const give = (id: InstanceId, k: number, active = 0) => {
    if (d.card(id).zone !== 'leader' && d.card(id).zone !== 'characters') return;
    const ps = d.pl(donor);
    const parts: [number, boolean][] = any
      ? [
          [Math.min(active, k), false],
          [k - Math.min(active, k), true],
        ]
      : [[k, g.state === 'rested']];
    for (const [n, rested] of parts) {
      if (n <= 0) continue;
      if (rested) ps.donRested -= n;
      else ps.donActive -= n;
      d.wcard(id).don += n;
      d.emit({
        type: 'DonGiven',
        player: donor,
        target: id,
        card: d.card(id).card,
        count: n,
        rested,
        by: 'effect',
      });
      hooks.donGiven?.(d, id, n);
    }
  };
  if (g.each) {
    // "up to N of your Characters ... M DON!! each" (G16, STB5-R1): "up to" allows fewer than M to a
    // target and fewer targets, so the DON!! on hand cap the targets only at one each. The player
    // picks up to min(N, DON!! available) targets, then a count 1 to min(M, DON!! left minus the
    // targets still to serve) for each, most first; a one-value range is not asked (M = 1).
    let ids = f.tmp?.sel;
    if (!ids) {
      const left = d.ro(you)[key];
      if (per <= 0 || left <= 0) return 'next';
      const cap = g.to.pick && 'upTo' in g.to.pick ? g.to.pick.upTo : Infinity;
      const sel: Selector =
        !g.to.pick && pool(c, g.to).length <= left
          ? g.to
          : { ...g.to, pick: { upTo: Math.min(left, cap) } };
      const picked = select(d, f, sel, { role: 'target', verb: 'give DON!! to' });
      if (picked === WAIT) return WAIT;
      ids = picked;
      f.tmp = { ...f.tmp, sel: ids, give: 0 };
    }
    // "Up to N ... each" with no target pick ("your Leader and all of your Characters up to 2 ...
    // each", OP18-046, OP14-105, OP13-042, EB03-026): no target can be skipped by choosing fewer,
    // so each count also offers 0 and nothing is reserved for later targets (E-Q11, CR 4-8-1;
    // review OP18-R8). Without `upTo` every target gets at least one, as before.
    const noPick = !g.to.pick && g.upTo === true;
    for (let i = f.tmp?.give ?? 0; i < ids.length; i++) {
      const id = ids[i]!;
      const hi = noPick
        ? Math.min(per, d.ro(you)[key])
        : Math.min(per, d.ro(you)[key] - (ids.length - i - 1));
      if (hi <= 0) {
        if (noPick) continue;
        break;
      }
      const lo = noPick ? 0 : 1;
      let k = hi;
      if (hi > lo) {
        const got = take(f);
        if (!Array.isArray(got)) {
          const counts = Array.from({ length: hi - lo + 1 }, (_, j) => hi - j);
          return ask(d, f, {
            kind: 'choose',
            player: you,
            prompt: `${nameOf(d, f)}: how many ${g.state} DON!! cards will you give to ${d.s.defs[d.card(id).card]?.name ?? id} (up to ${hi})?`,
            min: 1,
            max: 1,
            candidates: counts.map((j) => ({ option: String(j) })) as never,
            picked: [],
            role: 'mode',
            options: counts.map((j) => ({ id: String(j), label: j === 0 ? 'None' : `${j} DON!!` })),
          });
        }
        k = Math.min(hi, Math.max(lo, Number((got[0] as { option: string }).option)));
      }
      if (k > 0) give(id, k);
      f.tmp = { ...f.tmp, give: i + 1 };
    }
    return 'next';
  }
  const avail = Math.min(per, have());
  const wanted = f.tmp?.give;
  if (wanted === undefined && (avail <= 0 || pool(c, g.to).length === 0)) return 'next';
  let count = wanted ?? 1;
  if (wanted === undefined && avail > 1) {
    const got = take(f);
    if (!Array.isArray(got)) {
      // Most first: the first legal pick (and the AI's default) gives all.
      const counts = Array.from({ length: avail + 1 }, (_, i) => avail - i);
      return ask(d, f, {
        kind: 'choose',
        player: you,
        prompt: `${nameOf(d, f)}: how many ${any ? '' : `${g.state} `}DON!! cards will you give (up to ${avail})?`,
        min: 1,
        max: 1,
        candidates: counts.map((i) => ({ option: String(i) })) as never,
        picked: [],
        role: 'mode',
        options: counts.map((i) => ({
          id: String(i),
          label: i === 0 ? 'None' : `${i} DON!!`,
        })),
      });
    }
    count = Number((got[0] as { option: string }).option);
    if (count <= 0) return 'next';
    f.tmp = { ...f.tmp, give: count };
  }
  // Any of the opponent's DON!! (G20): which of them, active or rested, is the giver's choice. It is
  // asked only when both kinds are there and not all of them go (DON!! of a kind are the same, E-D4).
  let active = f.tmp?.act ?? 0;
  if (any && f.tmp?.act === undefined) {
    const ps = d.ro(donor);
    if (ps.donRested === 0) active = count;
    else if (ps.donActive === 0) active = 0;
    else if (count >= ps.donActive + ps.donRested) active = ps.donActive;
    else {
      const got = take(f);
      if (!Array.isArray(got))
        return ask(d, f, {
          kind: 'choose',
          player: you,
          prompt: `${nameOf(d, f)}: choose ${count} of your opponent's DON!! cards to give.`,
          min: count,
          max: count,
          candidates: [{ from: 'costActive' }, { from: 'costRested' }] as DonClass[],
          counts: [ps.donActive, ps.donRested],
          picked: [],
          role: 'target',
        });
      active = (got as DonClass[]).filter((cl) => cl.from === 'costActive').length;
    }
    f.tmp = { ...f.tmp, act: active };
  }
  // With a count chosen the target is owed; with one DON!! the player may still give none.
  const pk = g.to.pick;
  const n = !pk ? 1 : 'exactly' in pk ? pk.exactly : 'upTo' in pk ? pk.upTo : 1;
  const sel: Selector =
    avail > 1 || wanted !== undefined
      ? { ...g.to, pick: { exactly: n } }
      : { ...g.to, pick: { upTo: n } };
  const ids = select(d, f, sel, { role: 'target', verb: 'give DON!! to' });
  if (ids === WAIT) return WAIT;
  for (const id of ids) {
    const k = Math.min(count, have());
    if (k <= 0) break;
    give(id, k, active);
  }
  return 'next';
}

function move(
  d: Draft,
  f: EffectFrame,
  what: Selector,
  to: { zone: string; position?: string; faceUp?: boolean },
): Out {
  // A counted move's removals have run (owner, 2026-12-21): `tmp.cnt` holds how many left.
  if (f.ph === MOVE_PUSHED) return 'next';
  const zones = Array.isArray(what.from) ? what.from : [what.from];
  const you = f.controller;
  if (zones.length === 1 && zones[0] === 'self') {
    // "[Trigger] ... add this card to your hand" (G57): the card is in the [Trigger] slot while its
    // effect resolves. The trigger frame then leaves it where the effect put it (CR 10-1-5-3).
    const me = d.s.cards[f.card];
    if (!me || me.zone !== 'resolving') return 'next';
    moveCard(d, f.card, 'hand', { extra: { reason: 'effect' } });
    f.acted = true;
    return 'next';
  }
  if (zones.includes('deckTop') && (zones.length !== 1 || to.zone !== 'life'))
    return unsupported(d, f, `move from the deck top to ${to.zone}`);
  if (zones.length === 1 && zones[0] === 'deckTop') {
    // "Add up to 1 card from the top of your deck to the top of your Life cards."
    // Only "up to" / "may" is optional (CR 8-1-2): `exactly` (or no pick) adds the card (OP05-098).
    const mandatory = !what.pick || 'exactly' in what.pick;
    const g = mandatory ? true : take(f);
    const deck = d.ro(rel(ctxOf(d, f), what.owner === 'opponent' ? 'opponent' : 'you')).deck;
    if (deck.length === 0) return 'next';
    if (g === undefined)
      return ask(d, f, {
        kind: 'optional',
        player: you,
        prompt: `${nameOf(d, f)}: add the top card of your deck to the top of your Life cards?`,
        role: 'use',
      });
    if (g === true)
      moveCard(d, deck[0]!, 'life', {
        position: 'top',
        faceUp: to.faceUp ?? false,
        extra: { reason: 'effect' },
      });
    return 'next';
  }
  if (to.zone === 'life' && zones.length === 1 && zones[0] === 'characters') {
    // A Character into its owner's Life (G61): at the top or bottom, face-up or face-down, whoever
    // owns it. A chosen card waits for the controller's answer on which end (`top or bottom`).
    let ids = f.tmp?.sel;
    if (!ids) {
      const picked = select(d, f, what, { role: 'target', verb: 'place into Life' });
      if (picked === WAIT) return WAIT;
      ids = picked;
    }
    if (ids.length === 0) return 'next';
    let end: 'top' | 'bottom' = to.position === 'bottom' ? 'bottom' : 'top';
    if (to.position === 'topOrBottom') {
      f.tmp = { ...f.tmp, sel: ids };
      const e = lifeEnd(
        d,
        f,
        `${nameOf(d, f)}: place ${ids.length === 1 ? 'the Character' : 'the Characters'} at the top or the bottom of ${ids.length === 1 ? "its owner's" : "their owners'"} Life cards?`,
      );
      if (e === WAIT) return WAIT;
      end = e;
    }
    f.acted = true;
    const group = ids.length > 1 ? d.s.nextMod++ : undefined;
    for (const id of ids.slice().reverse())
      if (FIELD.has(d.card(id).zone))
        pushRemove(
          d,
          id,
          'life',
          { kind: 'effect', by: you },
          end,
          group,
          undefined,
          to.faceUp === true,
        );
    return 'next';
  }
  if (zones.length === 1 && zones[0] === 'lifeTopOrBottom') {
    // "Add 1 card from the top or bottom of your Life cards to your hand" (G45, OP09-104): your own
    // Life, mandatory; with one card there is nothing to choose. Not damage: no [Trigger] (QA-GR).
    // "You cannot add Life cards to your hand using your own effects" (G60) stops it.
    if (cannotLifeToHandByEffect(d.s, you)) return 'next';
    const life = d.ro(you).life;
    if (life.length === 0) return 'next';
    let bottom = false;
    if (life.length > 1) {
      const end = lifeEnd(d, f);
      if (end === WAIT) return WAIT;
      bottom = end === 'bottom';
    }
    const nid = moveCard(d, bottom ? life[life.length - 1]! : life[0]!, 'hand', {
      extra: { reason: 'life' },
    });
    // ST-10-14 wave G1: a face-up card sent to the deck instead was not added to the hand, so an
    // "If you do" that follows does not run (review m6b-ST-10-14 R2; QA-ST13 Q4 for a cost).
    if (d.card(nid).zone === 'hand') f.acted = true;
    else notDone(d, f);
    return 'next';
  }
  if (zones.length === 1 && zones[0] === 'lifeTop') {
    // "Add up to 1 card from the top of your opponent's Life cards to the owner's hand," or (G30)
    // "trash 1 card from the top of your (opponent's, each of your and your opponent's) Life
    // cards". Not damage: no [Trigger] (QA-GR). "Up to" may be declined, and it reveals nothing, so
    // it is asked; a trashed card goes face up.
    const toTrash = to.zone === 'trash';
    // OP-01 wave G3 (OP01-063): "place up to 1 card from your opponent's Life area at the bottom
    // of the owner's deck": face-down, not revealed, and not damage.
    const toDeck = to.zone === 'deck';
    const owners =
      what.owner === 'any'
        ? [you, other(you)]
        : [rel(ctxOf(d, f), what.owner === 'opponent' ? 'opponent' : 'you')];
    const owner = owners[0]!;
    // Your own Life card to your own hand by your own effect (G60); an opponent's goes to theirs.
    if (!toTrash && !toDeck && owner === you && cannotLifeToHandByEffect(d.s, you)) return 'next';
    const mandatory = !what.pick || 'exactly' in what.pick;
    // With every player's Life in play, only the players that have a Life card are asked about.
    if (owners.every((p) => d.ro(p).life.length === 0)) return 'next';
    const g = mandatory ? true : take(f);
    if (g === undefined)
      return ask(d, f, {
        kind: 'optional',
        player: you,
        prompt: toDeck
          ? `${nameOf(d, f)}: place the top card of ${owner === you ? 'your' : "your opponent's"} Life cards at the bottom of ${owner === you ? 'your' : 'their'} deck?`
          : `${nameOf(d, f)}: ${toTrash ? 'trash' : 'add'} the top card of ${owner === you ? 'your' : "your opponent's"} Life cards${toTrash ? '' : ` to ${owner === you ? 'your' : 'their'} hand`}?`,
        role: 'use',
      });
    if (g === true) {
      let redirected = false;
      for (const p of owners) {
        const top = d.ro(p).life[0];
        if (top === undefined) continue;
        if (toTrash) {
          moveCard(d, top, 'trash', { revealed: true, extra: { reason: 'effect' } });
          f.acted = true;
        } else if (toDeck) {
          moveCard(d, top, 'deck', { position: 'bottom', extra: { reason: 'effect' } });
          f.acted = true;
        } else {
          const nid = moveCard(d, top, 'hand', { extra: { reason: 'life' } });
          // G1: a face-up card sent to the deck instead was not added (review m6b-ST-10-14 R2).
          if (d.card(nid).zone === 'hand') f.acted = true;
          else redirected = true;
        }
      }
      if (redirected && !f.acted) notDone(d, f);
    }
    return 'next';
  }
  let ids: InstanceId[];
  if (
    ((to.zone === 'deck' && (to.position === 'topOrBottom' || to.position === 'bottom')) ||
      (to.zone === 'life' && to.position === 'topOrBottom')) &&
    f.tmp?.sel
  ) {
    ids = f.tmp.sel; // already chosen; waiting for the top or bottom answer, or the order
  } else {
    const picked = select(d, f, what, {
      role: 'target',
      verb:
        to.zone === 'hand'
          ? zones[0] === 'deck'
            ? 'reveal and add to your hand'
            : 'return'
          : 'choose',
    });
    if (picked === WAIT) return WAIT;
    ids = picked;
  }
  if (ids.length) f.acted = true;
  if (zones.length === 1 && zones[0] === 'deck' && to.zone === 'hand') {
    // "Reveal up to 1 [card] from your deck and add it to your hand" (OP-01 wave G1): `select`
    // showed it to both players; it goes to the hand in the open, as `lookAtTop` adds one.
    for (const id of ids) moveCard(d, id, 'hand', { revealed: true, extra: { reason: 'search' } });
    return 'next';
  }
  if (to.zone === 'deck' && to.position === 'topOrBottom') {
    // "Place 2 cards from your hand at the top or bottom of your deck in any order" (OP11-054,
    // OP08-050): one choice of end for all of them, then the player orders them, as `lookAtTop`
    // does (review m6b-OP-08 R3: at the top the order decides which card is drawn next).
    if (ids.length === 0) return 'next';
    let g = f.tmp?.top === undefined ? take(f) : undefined;
    if (f.tmp?.top === undefined && !Array.isArray(g)) {
      f.tmp = { ...f.tmp, sel: ids };
      return ask(d, f, {
        kind: 'choose',
        player: you,
        prompt: `${nameOf(d, f)}: place the ${ids.length} cards at the top or the bottom of your deck?`,
        min: 1,
        max: 1,
        candidates: [{ option: 'top' }, { option: 'bottom' }] as never,
        picked: [],
        role: 'mode',
        options: [
          { id: 'top', label: 'Top of the deck' },
          { id: 'bottom', label: 'Bottom of the deck' },
        ],
      });
    }
    if (f.tmp?.top === undefined)
      f.tmp = {
        ...f.tmp,
        sel: ids,
        top: (g as { option: string }[])[0]!.option === 'top',
        order: [],
      };
    else g = take(f);
    const top = f.tmp.top === true;
    const order = [...(f.tmp.order ?? [])];
    if (typeof g === 'string') order.push(g);
    const left = ids.filter((id) => !order.includes(id));
    if (left.length >= 2) {
      f.tmp = { ...f.tmp, order };
      const sorted = left.slice().sort();
      return ask(d, f, {
        kind: 'order',
        player: you,
        prompt: top
          ? `${nameOf(d, f)}: choose the next card from the top of your deck.`
          : `${nameOf(d, f)}: choose the next card to place at the bottom of your deck (it ends up above the ones after it).`,
        candidates: sorted,
        role: 'order',
        options: sorted.map((id) => ({ id, label: d.s.defs[d.card(id).card]!.name })),
      });
    }
    order.push(...left);
    // The other player must not learn the order (official OP06 Q&A, as `bottomOrder`): the cards
    // leave the hand in a fixed order, each slotted past the ones placed before it that rank
    // nearer the end it went to.
    const rank = new Map(order.map((id, i) => [id, i]));
    const placed: InstanceId[] = [];
    for (const id of ids.slice().sort()) {
      const r = rank.get(id)!;
      const n = placed.filter((x) => (top ? rank.get(x)! < r : rank.get(x)! > r)).length;
      moveCard(d, id, 'deck', {
        position: top ? 'top' : 'bottom',
        ...(n > 0 ? (top ? { under: n } : { above: n }) : {}),
        extra: { reason: 'effect' },
      });
      placed.push(id);
    }
    return 'next';
  }
  if (to.zone === 'life') {
    // Hand or trash to the top of Life (OP06-106; OP14-104 face-up), or to the end the controller
    // picks (OP18-099 to OP18-101, OP-18 wave G3: "to the top or bottom of your Life cards face-up").
    if (to.position === 'topOrBottom') {
      if (ids.length === 0) return 'next';
      f.tmp = { ...f.tmp, sel: ids };
      const end = lifeEnd(
        d,
        f,
        `${nameOf(d, f)}: place the card at the top or the bottom of your Life cards?`,
      );
      if (end === WAIT) return WAIT;
      placeCards(d, ids, { ...(to as Dest), position: end }, 'effect');
      return 'next';
    }
    placeCards(d, ids, to as Dest, 'effect');
    return 'next';
  }
  if (to.zone === 'deck' && to.position === 'shuffle')
    return shuffleIn(d, f, ids, what.owner, 'effect');
  if (zones.every((z) => z === 'trash' || z === 'hand')) {
    return placeHandTrash(d, f, ids, to as Dest, 'effect');
  }
  if (!zones.every((z) => z === 'characters' || z === 'stage') || to.zone === 'life')
    return unsupported(d, f, `move from ${zones.join('/')} to ${to.zone}`);
  const dest = to.zone as 'hand' | 'deck' | 'trash';
  const group = ids.length > 1 ? d.s.nextMod++ : undefined;
  // Several cards of one player placed at the bottom of their deck "in any order" (OP06-058): the
  // owner orders them (official OP06 Q&A), and the other player must not learn the order. The
  // cards leave in a fixed order, so the events say nothing; each is slotted above the ones owed
  // below it (`rank`). With cards of both players there is one each: nothing to order.
  let ranks: Map<InstanceId, number> | undefined;
  if (dest === 'deck' && to.position === 'bottom' && ids.length > 1) {
    const o = bottomOrder(d, f, ids);
    if (o === WAIT) return WAIT;
    ranks = o;
  }
  // A counted move (`{ didCount }`, owner 2026-12-21) waits for its removals, which mark it.
  const tok = f.tmp?.cnt !== undefined ? d.stack().indexOf(f) : undefined;
  for (const id of ids.slice().reverse()) {
    if (!FIELD.has(d.card(id).zone)) continue;
    pushRemove(
      d,
      id,
      dest,
      { kind: 'effect', by: you },
      dest === 'deck' ? (to.position === 'top' ? 'top' : 'bottom') : undefined,
      group,
      ranks?.get(id),
      undefined,
      tok,
    );
  }
  if (tok !== undefined) {
    f.ph = MOVE_PUSHED;
    f.tmp = { ...f.tmp, cntTok: tok };
    return 'jump';
  }
  return 'next';
}

/**
 * Cards from a hand or trash to a zone, for a cost or an effect. Several to a deck bottom: the
 * owner orders them, hidden from the other player. The cards move in a fixed order, each slotted
 * above those owed below it, so neither the event order nor a revealed identity (a hand card going
 * into the deck is not revealed) leaks it.
 */
function placeHandTrash(
  d: Draft,
  f: EffectFrame,
  ids: InstanceId[],
  to: Dest,
  reason: string,
): Out {
  let ranks: Map<InstanceId, number> | undefined;
  if (to.zone === 'deck' && to.position === 'bottom' && ids.length > 1) {
    const o = bottomOrder(d, f, ids);
    if (o === WAIT) return WAIT;
    ranks = o;
  }
  const placed: InstanceId[] = [];
  const held = heldOf(d, ids);
  for (const id of ranks ? ids.slice().sort() : ids) {
    const above = ranks ? placed.filter((p) => ranks!.get(p)! > ranks!.get(id)!).length : 0;
    const wasHand = d.card(id).zone === 'hand';
    moveCard(d, id, to.zone as 'hand', {
      revealed: !(wasHand && to.zone === 'deck'),
      // The declared deck position is honoured (M4a-07); hand and trash take the default.
      position: to.zone === 'deck' ? (to.position === 'bottom' ? 'bottom' : 'top') : undefined,
      ...(above > 0 ? { above } : {}),
      extra: { reason },
    });
    placed.push(id);
  }
  if (to.zone === 'trash') handTrashed(d, f, held, reason === 'cost');
  return 'next';
}

/**
 * Cards from a hand or trash into their owners' decks, which are then shuffled (OP-06 wave G2,
 * OP06-047: "your opponent returns all cards in their hand to their deck and shuffles their deck").
 * Nothing is asked: the cards leave in card id order, a hand card is not revealed, and each deck
 * the selector names is shuffled with the seeded RNG (the text shuffles it even when no card went
 * in), which also ends what anyone knew of its order. Returns 'next'.
 */
function shuffleIn(
  d: Draft,
  f: EffectFrame,
  ids: InstanceId[],
  owner: Selector['owner'],
  reason: string,
): Out {
  for (const id of ids.slice().sort())
    moveCard(d, id, 'deck', {
      revealed: d.card(id).zone !== 'hand',
      position: 'top',
      extra: { reason },
    });
  if (ids.length) f.acted = true;
  const c = ctxOf(d, f);
  const decks = owner === 'any' ? [f.controller, other(f.controller)] : [rel(c, owner)];
  for (const p of decks) shuffleDeck(d, p);
  return 'next';
}

/**
 * Several of one player's cards placed at the bottom of their deck "in any order" (OP06-058, and
 * from a hand or trash: OP16-047, OP17-053, OP17-095): the owner orders them (official OP06 Q&A),
 * and the other player must not learn the order. The cards leave in a fixed order, so the events
 * say nothing; each is slotted above the ones owed below it (`rank`). With cards of both players
 * there is one each: nothing to order. Returns the ranks, undefined when there is nothing to
 * order, or WAIT after asking the owner for the next card.
 */
function bottomOrder(
  d: Draft,
  f: EffectFrame,
  ids: InstanceId[],
): Map<InstanceId, number> | undefined | typeof WAIT {
  const owner = d.card(ids[0]!).owner;
  if (!ids.every((id) => d.card(id).owner === owner)) return undefined;
  const order = [...(f.tmp?.order ?? [])];
  const g = take(f);
  if (typeof g === 'string') order.push(g);
  const left = ids.filter((id) => !order.includes(id));
  if (left.length >= 2) {
    f.tmp = { ...f.tmp, sel: ids, order };
    ask(d, f, {
      kind: 'order',
      player: owner,
      prompt: `${nameOf(d, f)}: choose the next card to place at the bottom of your deck (it ends up above the ones after it).`,
      candidates: left.slice().sort(),
      role: 'order',
      options: left
        .slice()
        .sort()
        .map((id) => ({ id, label: d.s.defs[d.card(id).card]!.name })),
    });
    return WAIT;
  }
  order.push(...left);
  return new Map(order.map((id, i) => [id, i]));
}

/**
 * "Look at N cards from the top of your deck; reveal up to K … and add them to your hand. Then,
 * place the rest at the bottom of your deck in any order." The looked-at cards stay in the deck and
 * are visible to the controller only (`frame.look`, CR 11-3-1).
 */
function lookAtTop(
  d: Draft,
  f: EffectFrame,
  spec: Extract<EffectAction, { lookAtTop: unknown }>['lookAtTop'],
): Out {
  const c = ctxOf(d, f);
  const owner = rel(c, spec.player ?? 'you');
  if (f.ph === undefined) {
    const look = d.ro(owner).deck.slice(0, spec.n);
    f.look = look;
    f.ph = 1;
    f.tmp = { take: 0 };
    d.emit({ type: 'CardsLooked', player: f.controller, owner, count: look.length });
  }
  let look = f.look ?? [];
  const tmp = { ...(f.tmp ?? {}) };
  while ((tmp.take ?? 0) < spec.take.length) {
    const tk = spec.take[tmp.take ?? 0]!;
    const g = take(f);
    if (Array.isArray(g)) {
      if (tk.to === 'play') {
        // Play the cards taken, for free (G17): the same frames as the `play` action, with the
        // batch rule for several. The effect resumes here once they are played.
        const ids = g as InstanceId[];
        look = look.filter((id) => !ids.includes(id));
        f.look = look;
        tmp.take = (tmp.take ?? 0) + 1;
        f.tmp = tmp;
        const batch = ids.length > 1 ? d.s.nextMod++ : undefined;
        if (ids.length) f.acted = true;
        for (const id of ids.slice().reverse()) {
          const pf: Frame = {
            f: 'play',
            card: id,
            player: f.controller,
            step: 'pay',
            free: true,
            via: viaOf(d, f),
          };
          if (batch !== undefined) pf.batch = batch;
          if (tk.rested) pf.rested = true;
          push(d, pf);
        }
        return 'jump';
      }
      for (const id of g as InstanceId[]) {
        if (tk.reveal)
          d.emit({
            type: 'CardRevealed',
            instance: id,
            card: d.card(id).card,
            player: f.controller,
            reason: 'search',
          });
        if (tk.to === 'trash')
          // "Trash up to N cards" (OP-03 wave G4, OP03-083): face-up, public.
          moveCard(d, id, 'trash', { revealed: true, extra: { reason: 'search' } });
        else if (tk.to === 'lifeTop')
          moveCard(d, id, 'life', {
            position: 'top',
            // Face-up when the card says so (ST-10-14 wave G5): public, so revealed.
            faceUp: tk.faceUp === true,
            ...(tk.faceUp ? { revealed: true } : {}),
            extra: { reason: 'search' },
          });
        else moveCard(d, id, 'hand', { revealed: tk.reveal === true, extra: { reason: 'search' } });
      }
      look = look.filter((id) => !(g as InstanceId[]).includes(id));
      f.look = look;
      tmp.take = (tmp.take ?? 0) + 1;
      f.tmp = tmp;
      continue;
    }
    const cands = look
      .filter((id) => !tk.filter || matches(c, id, tk.filter))
      // Only Characters and Stages are played, and not one an effect bars you from playing.
      .filter((id) => {
        if (tk.to !== 'play') return true;
        const cat = d.s.defs[d.card(id).card]!.category;
        return (
          (cat === 'Character' || cat === 'Stage') && !playBlocked(d.s, f.controller, id, true)
        );
      })
      .sort();
    const n = 'upTo' in tk.pick ? tk.pick.upTo : 'exactly' in tk.pick ? tk.pick.exactly : 1;
    if (look.length === 0) {
      // Nothing was looked at (the deck is empty, which is public): nothing to choose (M4b-05,
      // effect-dsl 4.11). With cards looked at but none eligible the choice is still asked, with
      // max 0 (the UI answers `done`): skipping it would tell the opponent the top cards hold no
      // match (CR 8-4-4-2, ADR 0005).
      tmp.take = (tmp.take ?? 0) + 1;
      f.tmp = tmp;
      continue;
    }
    f.tmp = tmp;
    return ask(d, f, {
      kind: 'choose',
      player: f.controller,
      prompt: `${nameOf(d, f)}: choose up to ${n} of the cards you are looking at to ${tk.to === 'play' ? 'play' : tk.to === 'trash' ? 'trash' : `add to your ${tk.to === 'lifeTop' ? 'Life cards' : 'hand'}`}.`,
      min: 0,
      max: Math.min(n, cands.length),
      candidates: cands,
      picked: [],
      role: 'target',
      secret: true,
      ...(n > cands.length && isServerGame(d.s) ? { asksOn: true } : {}),
    });
  }
  if (spec.rest === 'stay') {
    // Look only (G31): nothing is taken and nothing moves. The looker remembers the cards (the
    // opponent's deck included) until they move or the deck is shuffled; the other player is told
    // only that a look happened (`CardsLooked`).
    markKnown(d, look, [f.controller]);
    delete f.look;
    return 'next';
  }
  if (spec.rest === 'trash') {
    // "Then, trash the rest" (OP17-080): face up, public.
    for (const id of look) moveCard(d, id, 'trash', { revealed: true, extra: { reason: 'look' } });
    delete f.look;
    return 'next';
  }
  // `topAnyOrder` (G31): back on top, in an order chosen; the top-or-bottom question is skipped.
  if (spec.rest === 'topAnyOrder') tmp.top = true;
  // The rest: optionally top or bottom (OP17-050: all together, QA-OP17), in an order chosen.
  if (spec.rest === 'topOrBottomAnyOrder' && tmp.top === undefined && look.length > 0) {
    const g = take(f);
    if (!Array.isArray(g)) {
      f.tmp = tmp;
      return ask(d, f, {
        kind: 'choose',
        player: f.controller,
        prompt: `${nameOf(d, f)}: place the ${look.length} cards at the top or the bottom of your deck?`,
        min: 1,
        max: 1,
        candidates: [{ option: 'top' }, { option: 'bottom' }] as never,
        picked: [],
        role: 'mode',
        options: [
          { id: 'top', label: 'Top of the deck' },
          { id: 'bottom', label: 'Bottom of the deck' },
        ],
      });
    }
    tmp.top = (g[0] as { option: string }).option === 'top';
  }
  const order = [...(tmp.order ?? [])];
  const g = take(f);
  if (typeof g === 'string') order.push(g);
  const left = look.filter((id) => !order.includes(id));
  if (left.length >= 2) {
    tmp.order = order;
    f.tmp = tmp;
    const top = tmp.top === true;
    return ask(d, f, {
      kind: 'order',
      player: f.controller,
      prompt: top
        ? `${nameOf(d, f)}: choose the next card from the top of your deck.`
        : `${nameOf(d, f)}: choose the next card to place at the bottom of your deck (it ends up above the ones after it).`,
      candidates: left.slice().sort(),
      role: 'order',
      options: left
        .slice()
        .sort()
        .map((id) => ({ id, label: d.s.defs[d.card(id).card]!.name })),
    });
  }
  order.push(...left);
  if (tmp.top === true) {
    for (const id of order.slice().reverse())
      moveCard(d, id, 'deck', { position: 'top', extra: { reason: 'look' } });
  } else {
    for (const id of order)
      moveCard(d, id, 'deck', { position: 'bottom', extra: { reason: 'look' } });
  }
  if (owner === f.controller) markKnown(d, order, [f.controller]);
  delete f.look;
  return 'next';
}

/**
 * "Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top
 * or bottom of the Life cards", and "look at all of your Life cards and place them back in any
 * order" (G64). The cards never leave their owner's Life (rules-digest 108): they keep their face
 * state, and nothing is removed, so no Life watcher fires. Only the controller sees them (the
 * `looking` list of the projection) and remembers them (`known`); the other player is told that a
 * look happened and which end a card went back to, which anyone watching the Life area would see.
 * The decisions asked are public facts only (whose Life, which end, the order of a known count).
 */
function lookAtLife(
  d: Draft,
  f: EffectFrame,
  spec: Extract<EffectAction, { lookAtLife: unknown }>['lookAtLife'],
): Out {
  const you = f.controller;
  if (spec.n === 'all') {
    // A whole Life area, yours or (EB-01 wave G3) your opponent's, in an order you choose (top
    // first). You look and order; the cards stay in their owner's Life, faces as they were.
    const owner = spec.owner === 'opponent' ? other(you) : you;
    const whose = owner === you ? 'your' : "your opponent's";
    if (f.ph === undefined) {
      const ids = d.ro(owner).life.slice();
      if (ids.length === 0) return 'next';
      f.look = ids;
      f.ph = 2;
      f.tmp = { order: [] };
      markKnown(d, ids, [you]);
      d.emit({ type: 'CardsLooked', player: you, owner, count: ids.length, zone: 'life' });
    }
    let look = f.look ?? [];
    if (spec.toDeckTop && !f.tmp?.top) {
      // ST-10-14 wave G2: 1 of the cards to the top of your deck, face-down (QA-ST13 Q8), first.
      let id = look.length === 1 ? look[0] : undefined;
      if (id === undefined) {
        const g = take(f);
        if (!Array.isArray(g)) {
          const sorted = look.slice().sort();
          return ask(d, f, {
            kind: 'choose',
            player: you,
            prompt: `${nameOf(d, f)}: choose 1 of your Life cards to place at the top of your deck.`,
            min: 1,
            max: 1,
            candidates: sorted,
            picked: [],
            role: 'target',
            secret: true,
          });
        }
        id = g[0] as InstanceId;
      }
      // A face-up Life card is public: both players saw it go to the deck top, so both still know
      // it (review m6b-ST-10-14 R4, as G1's deck-bottom card); a face-down one only its owner.
      const wasFaceUp = d.card(id).faceUp === true;
      const nid = moveCard(d, id, 'deck', { position: 'top', extra: { reason: 'look' } });
      markKnown(d, nid, wasFaceUp ? ['p1', 'p2'] : [you]);
      look = look.filter((x) => x !== id);
      f.look = look;
      f.tmp = { ...f.tmp, top: true };
    }
    const order = [...(f.tmp?.order ?? [])];
    const g = take(f);
    if (typeof g === 'string') order.push(g);
    const left = look.filter((id) => !order.includes(id));
    if (left.length >= 2) {
      f.tmp = { ...f.tmp, order };
      const sorted = left.slice().sort();
      return ask(d, f, {
        kind: 'order',
        player: you,
        prompt: `${nameOf(d, f)}: choose the next card from the top of ${whose} Life cards.`,
        candidates: sorted,
        role: 'order',
        options: sorted.map((id) => ({ id, label: d.s.defs[d.card(id).card]!.name })),
      });
    }
    order.push(...left);
    orderLife(d, owner, order);
    markKnown(d, order, [you]);
    // The owner did not see the new order: what they knew of their face-down cards was where they
    // were, so they forget it (an opponent's order is hidden from them).
    if (owner !== you)
      d.s.known = { ...d.s.known, [owner]: d.s.known[owner].filter((x) => !order.includes(x)) };
    delete f.look;
    return 'next';
  }
  // One card: whose Life (a choice, with the option to look at none, for "your or your opponent's"),
  // then which end it goes back to.
  if (f.ph === undefined) {
    const holders = (
      spec.owner === 'any' ? [you, other(you)] : [spec.owner === 'you' ? you : other(you)]
    ).filter((p) => d.ro(p).life.length > 0);
    if (holders.length === 0) return 'next';
    let owner = holders[0]!;
    if (spec.owner === 'any') {
      const g = take(f);
      if (!Array.isArray(g)) {
        const options = [
          ...holders.map((p) => ({
            id: p === you ? 'you' : 'opponent',
            label: p === you ? 'Your Life cards' : "Your opponent's Life cards",
          })),
          { id: 'none', label: 'Do not look' },
        ];
        return ask(d, f, {
          kind: 'choose',
          player: you,
          prompt: `${nameOf(d, f)}: look at the top card of whose Life cards (up to 1)?`,
          min: 1,
          max: 1,
          candidates: options.map((o) => ({ option: o.id })) as never,
          picked: [],
          role: 'mode',
          options,
        });
      }
      const pickedId = (g[0] as { option: string }).option;
      if (pickedId === 'none') return 'next';
      owner = pickedId === 'you' ? you : other(you);
      if (!holders.includes(owner)) return 'next';
    }
    const top = d.ro(owner).life[0]!;
    f.look = [top];
    f.ph = 1;
    f.tmp = { lifeOwner: owner };
    markKnown(d, top, [you]);
    d.emit({ type: 'CardsLooked', player: you, owner, count: 1, zone: 'life' });
  }
  const owner = f.tmp?.lifeOwner ?? you;
  const seen = f.look?.[0];
  if (seen === undefined || d.ro(owner).life[0] !== seen) {
    delete f.look;
    return 'next';
  }
  let end: 'top' | 'bottom' = 'top';
  // With one Life card there is no other end to choose (the count is public).
  if (d.ro(owner).life.length > 1) {
    const e = lifeEnd(
      d,
      f,
      `${nameOf(d, f)}: place the card you looked at at the top or the bottom of ${owner === you ? 'your' : "your opponent's"} Life cards?`,
    );
    if (e === WAIT) return WAIT;
    end = e;
  }
  placeLife(d, owner, seen, end);
  markKnown(d, seen, [you]);
  delete f.look;
  f.acted = true;
  return 'next';
}

function runInternal(d: Draft, f: EffectFrame, st: InternalStep): void {
  const you = f.controller;
  switch (st.op) {
    case 'emit':
      d.emit({ type: 'EffectResolved', label: st.label, instance: f.card, player: you });
      return;
    case 'draw':
      draw(d, you, st.n);
      return;
    case 'lifeToHand':
      if (!cannotLifeToHandByEffect(d.s, you)) lifeToHand(d, you, st.n);
      return;
    case 'damage': {
      const p = st.player === 'you' ? you : other(you);
      d.emit({ type: 'DamageDealt', player: p, amount: st.n, by: you, effect: true });
      push(d, {
        f: 'damage',
        player: p,
        remaining: st.n,
        banish: false,
        battle: false,
        by: you,
        pending: null,
      });
      return;
    }
    case 'ko':
      pushKo(d, st.target, { kind: 'effect', by: you });
      return;
    case 'setActive':
      if (d.s.cards[f.card]) setActive(d, f.card);
      return;
  }
}

/** Route a decision's answer to the effect frame waiting on it. */
export function answerEffect(d: Draft, got: Got): void {
  const f = top(d);
  if (!f || f.f !== 'effect') throw new Error('No effect is waiting for a decision');
  f.got = got;
}
