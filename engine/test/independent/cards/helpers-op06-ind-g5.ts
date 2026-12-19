/**
 * Helpers for the OP-06 independent tests, group 5 (OP06-026, -043, -047, -102, -110, -111, -114).
 * Public API and the group-4 helpers only. Scenery stats are noted next to each constant.
 */
import { project, projectEvents, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attackTargets, canAttack } from '../helpers.ts';
import { kind } from './kit.ts';

export * from './helpers-op06-ind-g4.ts';

/** Stages as scenery (no [Activate]; passive or [Your Turn] text that never matters here). */
export const STG = {
  /** OP04-096 Corrida Coliseum: Black Stage, cost 1, passive for a [Dressrosa] Leader. */
  one: 'OP04-096',
  /** OP05-097 Mary Geoise: Black Stage, cost 1, passive on [Celestial Dragons] play costs. */
  oneB: 'OP05-097',
  /** OP02-024 Moby Dick: Red Stage, cost 2, [Your Turn] for an [Edward.Newgate] Leader. */
  two: 'OP02-024',
} as const;

/** Slash-attribute vanilla Characters. */
export const SL = {
  /** ST04-013 X.Drake: Purple, cost 3, 5000, Slash. */
  c3: 'ST04-013',
  /** OP03-006 Speed Jil: Red, cost 4, 6000, Slash. */
  c4: 'OP03-006',
  /** OP15-030 Hyouzou: Green, cost 5, 6000, Slash. */
  c5: 'OP15-030',
} as const;

/** Whether `attacker` may attack `target` right now (the engine's own legality). */
export const mayAttack = (g: TestGame, attacker: string, target: string): boolean =>
  canAttack(g, attacker, target);

export const targetsOf = (g: TestGame, attacker: string) => attackTargets(g, attacker);

/** Everything `viewer` sees (view plus the projected events since `from`), as one string. */
export function seenBy(g: TestGame, viewer: PlayerId, from = 0): string {
  return JSON.stringify([project(g.state, viewer), projectEvents(g.events.slice(from), viewer)]);
}

export { act, kind };
