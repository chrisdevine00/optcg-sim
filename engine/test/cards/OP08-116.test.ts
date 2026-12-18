/** OP08-116 Burn Bazooka. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, hand, option, pick } from './helpers.ts';
import { counterGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-116';
const GENBO = 'OP06-105'; // {Shandian Warrior} vanilla, cost 3
const lifeCards = (g: ReturnType<typeof counterGame>) => g.zone('p1', 'life');
const start = (hnd: string[], life: string[]) =>
  counterGame(ID, { leader: 'ST01-001', hand: [ID, ...hnd], life }, [], V.c5, 'counter');

describe('OP08-116 Burn Bazooka', () => {
  it('[Counter]: +4000 power during this battle to a Leader or Character', () => {
    const g = start([], [V.c1, V.c2, V.c3]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('then you may add a Life card (top or bottom) to your hand; if you do, a {Shandian Warrior} from hand goes to the top of Life face-up', () => {
    const g = start([GENBO], [V.c1, V.c2, V.c3]);
    pick(g, [g.leader('p1')]);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    expect(hand(g, 'p1')).toContain(V.c3);
    pick(g, [g.find('p1', 'hand', GENBO)]);
    const life = lifeCards(g);
    expect(life.map((c) => c.card)).toEqual([GENBO, V.c1, V.c2]);
    expect(life[0]!.faceUp).toBe(true);
  });

  it('the Life step may be declined: nothing moves', () => {
    const g = start([GENBO], [V.c1, V.c2, V.c3]);
    pick(g, [g.leader('p1')]);
    decline(g);
    expect(lifeCards(g)).toHaveLength(3);
    expect(hand(g, 'p1')).toEqual([GENBO]);
  });

  it('with no {Shandian Warrior} in hand the Life card is still added to the hand and nothing goes back', () => {
    const g = start([V.c4], [V.c1, V.c2, V.c3]);
    pick(g, [g.leader('p1')]);
    accept(g);
    option(g, 'top');
    expect(lifeCards(g)).toHaveLength(2);
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c4].sort());
  });

  it('with 0 Life the Life step is skipped', () => {
    const g = start([GENBO], []);
    pick(g, [g.leader('p1')]);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(lifeCards(g)).toHaveLength(0);
  });
});
