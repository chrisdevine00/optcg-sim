/** Helpers for the ST-10 / ST-11 group 1 card tests. */
import type { InstanceId, PlayerSpec } from '@optcg/engine';
import { withAbilities, type Ability } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

export { PLAIN_BLUE, PLAIN_PURPLE, V };
export { activate, offeredAb, canPick } from './helpers-w3s.ts';
export { plant, oppAttack, canBlockWith } from './helpers-op15g2.ts';
export { plantReturnDon } from './helpers-stg1.ts';

/** p1's Leader (a plain Purple one) and a plain Blue p2 Leader; p1 has 5 active DON!!. */
export function mk(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  extra: Parameters<typeof game>[2] = {},
): TestGame {
  return game(
    { leader: PLAIN_PURPLE, costArea: { active: 5, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, ...p2 },
    extra,
  );
}

export const rested = (card: string) => ({ card, rested: true });

/** Cost 3 {FILM} Character with a Blocker only (ST11-002 Uta: its [End of Your Turn] is not run here). */
export const FILM_CHAR = 'ST11-002';
/** A Blocker-only Character: cost 2 / 2000 (Ideo) and cost 6 / 7000 (Wanda). */
export const BLK2 = 'OP04-077';
export const BLK6 = 'EB03-019';
/** An Event with no script of its own (cost 3, draw 2): hand fodder. */
export const EVENT = 'OP03-056';
export const UTA = 'ST11-001';

/** Answer every pending DON!! choice (cost-area DON!! first). */
export { payDon } from './helpers.ts';

/** The p2 Leader gets an [On Your Opponent's Attack] that makes p1 return 1 DON!! (an opponent's effect). */
export function plantOppReturnOnAttack(g: TestGame): void {
  g.state = withAbilities(g.state, PLAIN_BLUE, [
    {
      id: 'planted',
      kind: 'auto',
      when: ['onOpponentAttack'],
      effect: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
    } as unknown as Ability,
  ]);
}

/** p1 attacks p2's Leader with `attacker`. */
export function attackLeader(g: TestGame, attacker: InstanceId): void {
  g.act({ type: 'attack', attacker, target: g.leader('p2') });
}

/** Resolve whatever is pending until a `main`, `block` or `counter` decision (DON!! picks answered). */
export function settleDon(g: TestGame): void {
  for (let i = 0; i < 6; i++) {
    const d = dec(g);
    if (d?.kind !== 'choose') return;
    const a = g
      .legal()
      .find((x) => x.type === 'pick' && typeof x.choice === 'object' && 'from' in x.choice);
    if (!a) return;
    g.act(a as never);
  }
}
