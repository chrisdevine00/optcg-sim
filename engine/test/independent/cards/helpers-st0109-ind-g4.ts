/**
 * Helpers for the independent tests of ST05-016/017, ST06-001/002/004/005/006/007/010/012/014..017
 * and ST07-001/003/004/005/007/008 (group 4). Public API and the shared independent helpers only.
 *
 * Scenery (stats checked against cards/data):
 *  - ST06-008 Hina: Black, cost 3, [On Play] give up to 1 opponent Character -4 cost this turn.
 *  - ST06-009 Fullbody: cost 2, 4000, vanilla.  OP01-023 Marco: cost 3, 5000.  OP01-018 Hajrudin: cost 4, 6000.
 *  - OP02-006 Kingdew: cost 5, 7000.  OP02-007 Thatch: cost 6, 8000.  OP12-005 Shiki: cost 8, 10000.
 *  - ST05-001 Shanks: Purple Leader, 5000, {FILM}.  ST05-007 Gordon: cost 1, 3000, {FILM}.  P-015 Sunny-Kun: {FILM}.
 *  - ST06-001 Sakazuki: Black Leader {Navy}.  ST07-001 Charlotte Linlin: Yellow Leader.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  at,
  attack,
  choose,
  decision,
  kind,
  passBlock,
  playFromHand,
} from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

export const HINA = 'ST06-008';
export const SHANKS = 'ST05-001';
export const SAKAZUKI = 'ST06-001';
export const LINLIN = 'ST07-001';
/** Life filler with distinct ids so their order can be told apart (none has a [Trigger]). */
export const LIFE = ['OP01-023', 'OP02-006', 'OP01-018'] as const;

/** DON!! counts of a player: deck, active, rested, given. */
export const dons = (g: TestGame, p: PlayerId) => queries.don(g.state, p);

/** p1 plays Hina from hand (cost 3) and gives -4 cost to `target`, an opponent Character of cost 4 or less. */
export function hinaOn(g: TestGame, target: InstanceId): void {
  playFromHand(g, HINA);
  choose(g, [target]);
}

/** After an attack was declared: no block, no counter; Life [Trigger]s are activated or not as asked. */
export function resolveHits(g: TestGame, activateTrigger = false): void {
  passBlock(g);
  for (let i = 0; i < 12; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: activateTrigger });
    else break;
  }
}

/** The pending decision, for readable failure messages. */
export function pend(g: TestGame): string {
  const d = decision(g);
  return d ? `${d.kind}/${d.player}/${d.purpose ?? ''}/${d.prompt ?? ''}` : 'none';
}

/** The active player's `attacker` attacks `target`, then the battle runs with no block or counter. */
export function swing(
  g: TestGame,
  attacker: InstanceId,
  target: InstanceId,
  trigger = false,
): void {
  attack(g, attacker, target);
  resolveHits(g, trigger);
}

/** Pick the named option (top/bottom, you/opponent, ...) of the pending choose. */
export function option(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** Shorthand for the first copy of a card on p1's side. */
export const mine = (g: TestGame, zone: Parameters<TestGame['zone']>[1], card: string) =>
  at(g, 'p1', zone, card);

/** Legal [Blocker] choices of the pending Block Step (excluding "no block"). */
export function blockers(g: TestGame): InstanceId[] {
  return g.legal().flatMap((a) => (a.type === 'block' && a.blocker !== null ? [a.blocker] : []));
}
