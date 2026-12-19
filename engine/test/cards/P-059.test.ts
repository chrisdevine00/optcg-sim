/** P-059 The World's Continuation. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { char, counterWith, field, offered } from './helpers-st37.ts';

const ID = 'P-059';
const UTA = 'OP06-001';
const start = (leader: string = UTA) => counterWith(ID, { leader, characters: [V.c1, V.c2, V.c3] });

describe("P-059 The World's Continuation", () => {
  it('[Counter] with an [Uta] Leader: return 2 Characters to the hand; the Leader gains +4000 this battle', () => {
    const g = start();
    pick(g, [char(g, 'p1', V.c1), char(g, 'p1', V.c2)]);
    // The Characters chosen to return cannot be the ones that get the bonus.
    expect(offered(g)).toEqual([UTA, V.c3].sort());
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
    expect(hand(g, 'p1')).toEqual(expect.arrayContaining([V.c1, V.c2]));
    expect(field(g, 'p1')).toEqual([V.c3]);
  });

  it('returning 1 gives +2000, here to a Character', () => {
    const g = start();
    pick(g, [char(g, 'p1', V.c1)]);
    pick(g, [char(g, 'p1', V.c3)]);
    expect(g.power(char(g, 'p1', V.c3))).toBe(5000 + 2000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1" target: the bonus can be left unassigned', () => {
    const g = start();
    pick(g, [char(g, 'p1', V.c1), char(g, 'p1', V.c2)]);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(char(g, 'p1', V.c3))).toBe(5000);
  });

  it('"you may ... any number": returning none gives no bonus and no target prompt', () => {
    const g = start();
    none(g);
    expectDecision(g, 'counter', 'p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(field(g, 'p1')).toHaveLength(3);
  });

  it('must not fire without an [Uta] Leader: no Character is returned', () => {
    const g = start(PLAIN_BLUE);
    expectDecision(g, 'counter', 'p1');
    expect(field(g, 'p1')).toHaveLength(3);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the bonus lasts for this battle only', () => {
    const g = start();
    pick(g, [char(g, 'p1', V.c1), char(g, 'p1', V.c2)]);
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endCounter' });
    // 9000 vs 9000: the attacker still hits (attacker power >= defender), a Life card goes.
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
