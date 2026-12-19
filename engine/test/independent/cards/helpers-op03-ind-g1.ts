/**
 * Shared scenery for the OP-03 independent tests, group 1. Public API only (kit.ts, helpers.ts).
 * Stats are repeated where a test relies on them.
 */
import { queries, type InstanceId, type PlayerId, type PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';

export * from './kit.ts';
export { act, decision };
export {
  passBlock,
  passCounter,
  play,
  attack,
  noDefence,
  blockers,
  canAttack,
  attackTargets,
} from '../helpers.ts';

/** Scenery that is not part of the group. Vanilla (no text, no [Trigger]) unless said. */
export const SC = {
  /** ST01-001 Luffy: Red Leader, 5000, 5 Life. Only an [Activate: Main]. */
  luffy: 'ST01-001',
  /** ST03-001 Crocodile: Blue Leader, 5000, 5 Life, Baroque Works. Only an [Activate: Main]. */
  croc: 'ST03-001',
  /** ST04-001 Kaido: Purple Leader, 5000, 5 Life. */
  kaido: 'ST04-001',
  /** ST02-001 Kid: Green Leader, 5000, 5 Life. */
  kid: 'ST02-001',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000. */
  mohji: 'OP02-060',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon: 'ST05-007',
  /** ST01-003 Karoo: Red, cost 1, 3000, Counter +1000, {Animal}/{Alabasta}. Vanilla. */
  karoo: 'ST01-003',
  /** ST01-009 Nefeltari Vivi: Red, cost 2, 4000, Counter +1000, {Alabasta}. Vanilla. */
  alaC2: 'ST01-009',
  /** ST37-004 Tony Tony.Chopper: Red, cost 4, 6000, Counter +1000, {Animal}/{Alabasta}. Vanilla. */
  alaC4: 'ST37-004',
  /** OP13-011 Nefeltari Cobra: Red, cost 5, 6000, Counter +2000, {Alabasta}. Vanilla. */
  alaC5: 'OP13-011',
  /** OP01-006 Otama: Red, cost 1, 0 power, Counter +2000. [On Play] only. */
  p0: 'OP01-006',
  /** OP07-006 Sterry: Red, cost 1, 1000, Counter +1000. [On Play] only. */
  p1000: 'OP07-006',
  /** OP01-077 Perona: Blue, cost 1, 2000, Counter +1000. [On Play] only. */
  p2000: 'OP01-077',
} as const;

export const hand = (g: TestGame, p: PlayerId) =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const trash = (g: TestGame, p: PlayerId) => g.zone(p, 'trash').map((c) => c.card);
export const board = (g: TestGame, p: PlayerId) => g.zone(p, 'characters').map((c) => c.card);
export const deckOf = (g: TestGame, p: PlayerId) => g.zone(p, 'deck').map((c) => c.card);
export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);
export const times = (n: number, card: string): string[] => Array.from({ length: n }, () => card);
export const placed = (card: string, extra: object = {}) => ({ card, ...extra }) as never;
export const rested = (card: string) => placed(card, { rested: true });
export const fresh = (card: string) => placed(card, { playedThisTurn: true });

export type { InstanceId, PlayerSpec };

/** End the deciding player's turn, run through the opponent's decisions that are plain (none). */
export function endTurn(g: TestGame): void {
  act(g, { type: 'endTurn' });
}

/** Declare an attack, then finish the battle with no block and no counter; decline life triggers. */
export function swing(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  act(g, { type: 'attack', attacker, target });
  for (let i = 0; i < 12; i++) {
    const k = decision(g)?.kind;
    if (k === 'block') act(g, { type: 'block', blocker: null });
    else if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Pick a named option (a count, `top`, a mode id) in the pending choose decision. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** Pick the option of the pending choose decision whose label matches. */
export function pickLabel(g: TestGame, re: RegExp): void {
  const o = decision(g)?.options?.find((x) => re.test(x.label));
  if (!o) throw new Error(`No option matching ${re}: ${JSON.stringify(decision(g)?.options)}`);
  pickOpt(g, o.id);
}

/** Labels of the options of the pending choose decision. */
export function optionLabels(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.label) ?? [];
}

/** Answer every pending `order` decision with the first legal order (any order is allowed). */
export function anyOrder(g: TestGame): void {
  for (let i = 0; i < 12 && decision(g)?.kind === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

/** The defender (whoever is deciding) neither blocks nor counters; Life triggers are declined. */
export function endBattleP1(g: TestGame): void {
  for (let i = 0; i < 12; i++) {
    const k = decision(g)?.kind;
    if (k === 'block') act(g, { type: 'block', blocker: null });
    else if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Power of an instance now (null if it has none). */
export const pow = (g: TestGame, i: InstanceId) => g.power(i);

/** One line per decision for scratch exploration. */
export function dump(g: TestGame): string {
  const d = decision(g);
  return d
    ? `${d.kind}/${d.player} ${d.purpose ?? ''} "${d.prompt}" min=${d.min} max=${d.max} legal=${g
        .legal()
        .map((a) => a.type)
        .join(',')}`
    : 'none';
}
