/** OP01-029 Radical Beam!!. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none } from './helpers.ts';
import {
  canPick,
  choose,
  counterVs,
  finishBattle,
  triggerVs,
  useCounter,
  V,
} from './helpers-op01g2.ts';

const ID = 'OP01-029';
const life = (n: number) => Array.from({ length: n }, () => V.c1);

describe('OP01-029 Radical Beam!!', () => {
  it('[Counter]: +2000 power during this battle; with 3 Life that is all', () => {
    const g = counterVs({ hand: [ID], life: life(3) }, V.c5);
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('with 2 or less Life, that card gains an additional +2000 (exactly 2 and 1)', () => {
    for (const n of [2, 1]) {
      const g = counterVs({ hand: [ID], life: life(n) }, V.c5);
      useCounter(g, ID);
      choose(g, g.leader('p1'));
      expect(g.power(g.leader('p1'))).toBe(9000);
    }
  });

  it('works on a Character of yours, and the additional +2000 goes to that same card', () => {
    const g = counterVs({ hand: [ID], life: life(2), characters: [V.c2] }, V.c5);
    useCounter(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": with nothing chosen nothing is given, even at 2 Life', () => {
    const g = counterVs({ hand: [ID], life: life(2) }, V.c5);
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boost lasts the battle only', () => {
    const g = counterVs({ hand: [ID], life: life(3) }, V.c5);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: up to 1 of your Leader or Character cards gains +1000 power during this turn', () => {
    const g = triggerVs(ID, { characters: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(5000);
  });
});
