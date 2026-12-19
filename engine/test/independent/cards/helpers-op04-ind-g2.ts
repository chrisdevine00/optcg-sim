/**
 * Helpers for the OP-04 independent tests, group 2 (OP04-021 .. OP04-043 and OP04-119).
 * Public API, frozen fixtures and ./kit.ts only. Scenery stats are noted next to each constant.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, blockers, decision, passBlock } from '../helpers.ts';
import { choices, donChoices, kind } from './kit.ts';
import { at, pos, type Side } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

/** Leaders as scenery. */
export const DPL = {
  /** OP12-061 Donquixote Rosinante: Purple/Yellow, 5000, 4 Life, {Donquixote Pirates}. Only a Trafalgar Law K.O. replacement, inert here. */
  dp: 'OP12-061',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, {Straw Hat Crew}/{Supernovas}: not {Donquixote Pirates}. */
  notDp: 'ST01-001',
} as const;

/** Vanilla scenery by cost (types in the comment where a test depends on them). */
export const S = {
  /** P-015 Sunny-Kun: cost 1, 3000, Counter +1000. */
  c1: 'P-015',
  /** OP01-012 Sai: cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
} as const;

export const rested = (card: string) => ({ card, rested: true });

/** Rested / active DON!! of a player. */
export const don = (g: TestGame, p: PlayerId) => {
  const d = queries.don(g.state, p);
  return { active: d.active, rested: d.rested };
};

/** Is `inst` rested? */
export const isRested = (g: TestGame, inst: InstanceId) => g.card(inst).rested;

/** Decision summary for debugging. */
export function dbg(g: TestGame): string {
  const d = decision(g);
  return JSON.stringify({
    k: d?.kind,
    p: d?.player,
    prompt: d?.prompt,
    purpose: d?.purpose,
    src: d?.source?.card,
    min: d?.min,
    max: d?.max,
    opts: d?.options?.map((o) => o.id),
    legal: g.legal().length,
  });
}

/** Answer an `optional` yes/no. Fails loudly if the pending decision is not an `optional`. */
export function answer(g: TestGame, accept: boolean): void {
  const d = decision(g);
  if (d?.kind !== 'optional') throw new Error(`Expected optional, got ${dbg(g)}`);
  act(g, { type: 'optional', accept });
}

/** Pay N DON!! when the pending decision is a DON!! cost pick: picks from the cost area, active first. */
export function payCostDon(g: TestGame, n: number): void {
  for (let i = 0; i < n; i++) {
    const opts = donChoices(g);
    if (!opts.length) throw new Error(`Expected a DON!! cost pick, got ${dbg(g)}`);
    const want = opts.find((o) => o.from === 'costActive') ?? opts[0]!;
    act(g, { type: 'pick', choice: want });
  }
}

/** p2 attacks p1's Leader with the Character `atk` (a card id in p2's Characters); stops at the first decision. */
export function p2AttacksLeader(g: TestGame, atk: string): void {
  attack(g, at(g, 'p2', 'characters', atk), g.leader('p1'));
}

/** Finish the battle after the attack declaration step: no block, no Counter, decline Triggers. */
export function finishBattle(g: TestGame): void {
  passBlock(g);
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Card ids offered by a pending `choose`, sorted. */
export function offeredIds(g: TestGame): string[] {
  return choices(g)
    .map((i) => g.card(i).card)
    .sort();
}

export { blockers, pos, type Side };

/** Pick a named option (a `{ option }` pick) of the pending `choose`. */
export function pickOption(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** Resolve the pending `order` decision by choosing the effect whose label contains `labelPart` first. */
export function orderFirst(g: TestGame, labelPart: string): void {
  const d = decision(g);
  if (d?.kind !== 'order') throw new Error(`Expected order, got ${dbg(g)}`);
  const o = d.options?.find((x) => x.label.includes(labelPart));
  if (!o) throw new Error(`No order option with ${labelPart}: ${JSON.stringify(d.options)}`);
  act(g, { type: 'order', first: o.id });
}

/** Answer every `order` decision of the deciding player by taking the first listed option (a card-order pick). */
export function orderAll(g: TestGame): void {
  for (let i = 0; i < 12 && decision(g)?.kind === 'order'; i++) {
    act(g, { type: 'order', first: decision(g)!.options![0]!.id });
  }
}

/** True if an `optional` decision is pending whose "use" answer is legal. */
export function canUse(g: TestGame): boolean {
  return (
    decision(g)?.kind === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)
  );
}

/** The p1 player's end of turn: sends `endTurn` and returns. */
export function endTurn1(g: TestGame): void {
  act(g, { type: 'endTurn' });
}

/**
 * End p1's turn. If p1 then owes the "how many DON!! to set active" count question of an
 * [End of Your Turn] / delayed set-active, answer `count` (as a named option). Only that question
 * (purpose `mode` with numeric options) is answered here.
 */
export function endTurnSetDon(g: TestGame, count = '1'): void {
  act(g, { type: 'endTurn' });
  settleEndPhase(g, count);
}

/** The answering half of `endTurnSetDon`, for a turn already ended. */
export function settleEndPhase(g: TestGame, count = '1'): void {
  for (let i = 0; i < 8; i++) {
    const d = decision(g);
    if (d?.kind === 'order' && d.player === 'p1') orderAll(g);
    else if (
      d?.kind === 'choose' &&
      d.player === 'p1' &&
      d.purpose === 'mode' &&
      d.options?.some((o) => o.id === count)
    )
      pickOption(g, count);
    else break;
  }
}

/** Named options of the pending `choose` (their ids). */
export function optionChoicesOf(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.id) ?? [];
}

/** Pick the named option whose label contains `part` (case-insensitive) in the pending `choose`. */
export function pickOptionLabel(g: TestGame, part: string): void {
  const d = decision(g);
  const o = d?.options?.find((x) => x.label.toLowerCase().includes(part.toLowerCase()));
  if (!o) throw new Error(`No option with label ${part}: ${JSON.stringify(d?.options)}`);
  pickOption(g, o.id);
}

/**
 * Pick several cards in a multi-target `choose`, each time taking the first card of `targets` in the
 * engine's offered order (picks must follow that order), then confirm with `done` if still open.
 */
export function pickMany(g: TestGame, targets: InstanceId[]): void {
  const left = new Set(targets);
  for (let i = 0; i < targets.length; i++) {
    const next = choices(g).find((c) => left.has(c));
    if (!next) throw new Error(`None of the targets is offered: ${dbg(g)}`);
    act(g, { type: 'pick', choice: next });
    left.delete(next);
  }
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
}
