/** ST37-015 You're the One Who's a Minnow!!!. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, trash, V } from './helpers.ts';
import { char, CHOPPER, counterWith, finishAttack, offered, trig } from './helpers-st37.ts';

const ID = 'ST37-015';

describe("ST37-015 You're the One Who's a Minnow!!!", () => {
  it('[Counter] with only {Alabasta} Characters: +4000 power for the battle', () => {
    const g = counterWith(ID, { leader: PLAIN_BLUE, characters: [CHOPPER] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    finishAttack(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
  it('QA: with no Characters it does nothing', () => {
    const g = counterWith(ID, { leader: PLAIN_BLUE });
    expectDecision(g, 'counter', 'p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
  it('with a Character that is not {Alabasta} it does nothing', () => {
    const g = counterWith(ID, { leader: PLAIN_BLUE, characters: [CHOPPER, V.c1] });
    expectDecision(g, 'counter', 'p1');
  });
  it("[Trigger] trashes up to 1 opponent's Character with 5000 power or less (not a K.O.)", () => {
    const g = trig(ID, { leader: PLAIN_BLUE }, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(offered(g)).toEqual([V.c3]);
    pick(g, [char(g, 'p2', V.c3)]);
    expect(trash(g, 'p2')).toEqual([V.c3]);
  });
});
