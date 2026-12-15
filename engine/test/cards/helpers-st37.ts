/**
 * Constants and set-ups for the ST-37, ST-38 and December 2026 promo card tests. Every Character named
 * here is a vanilla, and every Leader's text is inert where the tests put it.
 */
import type { PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, endCounter, expectDecision, game, passBlock, PLAIN_BLUE, V } from './helpers.ts';

export { canPick, koByBattle, names, trig } from './helpers-op16g4.ts';
export { canAccept, canActivate, canAttack } from './helpers-op16g1.ts';
export { orderAll, plant } from './helpers-op15g2.ts';
export { mode } from './helpers-op14g3.ts';

/** ST37-001 Luffy ({Alabasta}; [When Attacking] only) and ST03-001 Crocodile ({Baroque Works}; [Activate: Main] only). */
export const ALA_LEADER = 'ST37-001';
export const BW_LEADER = PLAIN_BLUE;
/** {Alabasta} vanillas: Chopper cost 4 / 6000, Smoker cost 6 / 8000. */
export const CHOPPER = 'ST37-004';
export const SMOKER = 'ST37-011';
/** {Baroque Works} vanillas: Mr.9 cost 4 / 6000, Ms. Wednesday cost 5 / 6000. */
export const MR9 = 'ST38-014';
export const WEDNESDAY = 'ST38-002';
/** A cost 3 {Baroque Works} Character whose only text is [On K.O.]. */
export const DROPHY = 'ST38-007';
/** A card with a [Trigger] whose text does nothing in a hand. */
export const TRIGGER_CARD = 'ST37-017';
/** 2000 base power. */
export const P2000 = 'OP14-102';

type Side = Partial<PlayerSpec>;

/** p1's Main Phase, with plenty of active DON!!. */
export const mine = (p1: Side & { leader: PlayerSpec['leader'] }, p2: Side = {}): TestGame =>
  game({ costArea: { active: 10, rested: 0 }, ...p1 }, { leader: V_LEADER, ...p2 });
const V_LEADER = PLAIN_BLUE;

export const field = (g: TestGame, p: PlayerId): string[] =>
  g.zone(p, 'characters').map((c) => c.card);
export const char = (g: TestGame, p: PlayerId, card: string) => g.find(p, 'characters', card);

/** The cards (by number) the open choice offers, in zone order. */
export const offered = (g: TestGame): string[] =>
  g
    .legal()
    .flatMap((a) =>
      a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
    )
    .sort();

/** p2's 9000 Character attacks p1's Leader; stops at p1's first decision. */
export function attacked(p1: Side & { leader: PlayerSpec['leader'] }): TestGame {
  const g = game(p1, { leader: PLAIN_BLUE, characters: [V.c7] }, { turn: 4, activePlayer: 'p2' });
  g.act({ type: 'attack', attacker: char(g, 'p2', V.c7), target: g.leader('p1') });
  return g;
}

/** p1 plays `event` as a [Counter] while p2's 9000 Character attacks p1's Leader. */
export function counterWith(event: string, p1: Side & { leader: PlayerSpec['leader'] }): TestGame {
  const g = attacked({
    costArea: { active: 5, rested: 0 },
    ...p1,
    hand: [event, ...(p1.hand ?? [])] as string[],
  });
  if (dec(g)?.kind === 'block') passBlock(g);
  expectDecision(g, 'counter', 'p1');
  g.act({ type: 'activate', card: g.find('p1', 'hand', event), ability: 'counter' });
  return g;
}

/** p1's Leader attacks p2's Leader; stops at the first decision. */
export function leaderAttacks(g: TestGame): void {
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
}
/** Nobody blocks or counters, and every [Trigger] is declined. */
export function finishAttack(g: TestGame): void {
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
}
