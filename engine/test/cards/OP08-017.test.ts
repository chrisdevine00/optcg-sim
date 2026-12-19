/** OP08-017 I'd Never Shoot You!!!!. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, V } from './helpers.ts';
import { canPick, choose, counterStep, M1, trigStep, useCounter } from './helpers-op08g2.ts';

const ID = 'OP08-017';

describe("OP08-017 I'd Never Shoot You!!!!", () => {
  it('[Counter]: +4000 to your Leader during this battle, then -1000 to an opposing card this turn', () => {
    const g = counterStep({ hand: [ID] });
    const atk = g.find('p2', 'characters', V.c7);
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    choose(g, g.leader('p1'));
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true); // an opposing Leader or Character
    choose(g, atk);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(g.power(atk)).toBe(8000);
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3); // 9000 >= 8000: no damage
    expect(g.power(g.leader('p1'))).toBe(5000); // the +4000 was for the battle only
    expect(g.power(atk)).toBe(8000); // the -1000 lasts the turn
  });

  it('the +4000 can go to a Character of yours', () => {
    const g = counterStep({ hand: [ID], characters: [M1] });
    useCounter(g, ID);
    const mine = g.find('p1', 'characters', M1);
    expect(canPick(g, mine)).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    choose(g, mine);
    expect(g.power(mine)).toBe(7000);
  });

  it('"up to 1": either part may be declined', () => {
    const g = counterStep({ hand: [ID] });
    useCounter(g, ID);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('[Trigger]: +1000 to your Leader or Character this turn', () => {
    const g = trigStep(ID, { characters: [M1] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    choose(g, g.find('p1', 'characters', M1));
    expect(g.power(g.find('p1', 'characters', M1))).toBe(4000);
  });
});
