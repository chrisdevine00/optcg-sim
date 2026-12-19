/** Shared position for the OP02-089, -090 and -091 [Trigger] tests (opponent DON!! counts). */
import type { PlayerSpec } from '@optcg/engine';
import { endCounter, expectDecision, game, passBlock, PLAIN_BLUE, PURPLE, V } from './helpers.ts';

/** p2 (with `p2Don` active DON!! and `p2Given` given to its Leader) attacks p1's Leader; p1's top Life card is `top`. */
export function triggerWith(
  top: string,
  p2Don: number,
  p1: Partial<PlayerSpec> = {},
  p2Given = 0,
  p2Rested = 0,
) {
  const g = game(
    { leader: 'ST04-001', life: [top, PURPLE], costArea: { active: 3, rested: 0 }, ...p1 },
    {
      leader: p2Given ? { card: PLAIN_BLUE, don: p2Given } : PLAIN_BLUE,
      characters: [V.c7],
      costArea: { active: p2Don, rested: p2Rested },
    },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  passBlock(g);
  endCounter(g);
  expectDecision(g, 'trigger', 'p1');
  return g;
}
