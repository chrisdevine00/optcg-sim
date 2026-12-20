/**
 * Helpers for the independent tests of group 5 of the ST-01 to ST-09 batch:
 * ST07-009/010/011/013/015/016/017, ST08-001/002/004..009/013..015, ST09-001/002.
 * Public API and the shared independent helpers only.
 *
 * Scenery (stats checked against cards/data):
 *  - ST07-001 Charlotte Linlin: Yellow Leader, 5000, 5 Life, named [Charlotte Linlin].
 *  - ST07-010 Charlotte Linlin: Yellow Character, cost 7, 8000, named [Charlotte Linlin] (inert when placed).
 *  - ST06-008 Hina: Black, cost 3, [On Play] give up to 1 opponent Character -4 cost this turn.
 *  - ST08-008 Higuma: Black, cost 1, 2000, [On Play] -2 cost to an opponent Character.
 *  - Vanilla Characters by cost/power: see VN in helpers-st37-38.ts.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, at, attack, choose, decision, kind, passBlock } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

export const LINLIN_L = 'ST07-001';
export const LINLIN_C = 'ST07-010';
export const HINA = 'ST06-008';
/** Life filler with distinct ids (none has a [Trigger]). */
export const LIFE = ['OP01-023', 'OP02-006', 'OP01-018'] as const;
/** A Character card with a Life [Trigger] that is easy to recognise: ST03-010 Kuma "[Trigger] Play this card". */
export const TRIG_PLAY = 'ST03-010';

/** DON!! counts of a player: deck, active, rested, given. */
export const dons = (g: TestGame, p: PlayerId) => queries.don(g.state, p);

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

/** Pick the named option (top/bottom, ...) of the pending choose. */
export function option(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** Option ids and texts the pending decision offers. */
export function optionList(g: TestGame): { id: string; label: string }[] {
  return (decision(g)?.options ?? []).map((o) => ({ id: o.id, label: o.label }));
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

export { at, choose };
