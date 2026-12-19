/**
 * Constants and helpers for the OP-03 group 4 card tests (OP03-070 to OP03-098). Every card named
 * below is a vanilla, or a Leader whose text is inert where a test puts it.
 */
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import type { PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

export { mk, PLAIN_BLUE, V } from './helpers-op07g3.ts';
export { activate, canPick, offeredAb } from './helpers-w3s.ts';
export { damageGame } from './helpers-hancock-rosi.ts';
export { counterGame } from './helpers-a10g4.ts';

/** A {CP0} Leader [Rob Lucci] (OP07-079): only a [When Attacking] effect. */
export const CP_LEADER = 'OP07-079';
/** A {Water Seven} Leader [Monkey.D.Luffy] (OP18-022): only a [DON!! x3] [When Attacking]. */
export const WS_LEADER = 'OP18-022';
/** The {Galley-La Company}/{Water Seven} Leader [Iceburg] (OP03-058). */
export const ICEBURG = 'OP03-058';
/** A Leader that is neither {CP}, {Water Seven} nor [Iceburg]. */
export const OTHER_LEADER = PLAIN_BLUE;
/** {CP} vanillas by cost: [Jerry] {CP6} 2, [Nero] {CP9} 3, [Kumadori] {CP9} 4, [Jabra] {CP9} 5. */
export const CP = { c2: 'OP03-084', c3: 'OP03-087', c4: 'OP03-082', c5: 'OP03-085' } as const;
/** [Kalifa] {CP9}, cost 5, black vanilla (EB03-040). */
export const CP_BLACK5 = 'EB03-040';
/** {Navy} vanillas (black): [Komille] 1, [Doberman] 2, [Yamakaji] 3. */
export const NAVY = { c1: 'OP02-097', c2: 'OP02-107', c3: 'OP02-116' } as const;
/** [Bell-mère] {Former Navy}/{East Blue}, a vanilla (EB05-058). */
export const FORMER_NAVY = 'EB05-058';
/** An Event with no effect in these positions (OP03-056). */
export const EVENT = 'OP03-056';
/** A {Water Seven} vanilla Character is not needed: opponent cards are Purple vanillas V.c1 to V.c7. */

/** The cards of `p`'s `zone`, as ids. */
export const cardsIn = (
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
): string[] => g.zone(p, zone).map((c) => c.card);

/** True once p2 no longer has a Character `card`. */
export const gone = (g: TestGame, card: string): boolean =>
  g.zone('p2', 'characters').every((c) => c.card !== card);

/** Lower `target`'s cost by `n` for this turn (a stand-in for an effect that did it). */
export function lowerCost(g: TestGame, target: string, n: number, turn = 3): void {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target: g.find('p2', 'characters', target),
      amount: -n,
      duration: { kind: 'thisTurn', turn },
      controller: 'p1',
    },
  }).state;
}

/** p2's turn: p2's 9000 V.c7 attacks p1's rested `target`; no block, no counter. */
export function battleOn(
  target: { card: string; don?: number },
  p2Leader = PLAIN_PURPLE,
  p1Extra: Partial<PlayerSpec> = {},
): TestGame {
  const g = game(
    { leader: PLAIN_PURPLE, ...p1Extra, characters: [{ ...target, rested: true }] },
    { leader: p2Leader, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', target.card),
  });
  g.act({ type: 'block', blocker: null });
  endCounter(g);
  return g;
}

/** p2's turn: a planted [Activate: Main] on p2's Character `src` K.O.s p1's `victim` (an effect K.O.). */
export function effectKo(victim: { card: string; don?: number }, src = V.c1): TestGame {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [victim] },
    { leader: PLAIN_BLUE, characters: [src] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, src, [
    {
      id: 'k',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
    } as Ability,
  ]);
  g.act({ type: 'activate', card: g.find('p2', 'characters', src), ability: 'k' });
  return g;
}

/** Answer every open order decision with its first legal action (the owner's choice is irrelevant). */
export function settleOrder(g: TestGame): void {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}
