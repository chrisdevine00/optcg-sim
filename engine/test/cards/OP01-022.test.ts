/** OP01-022 Brook. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick } from './helpers.ts';
import { attackLeader, canPick, finishBattle, mk, V } from './helpers-op01g2.ts';

const ID = 'OP01-022';
const start = (don = 1) =>
  mk({ characters: [{ card: ID, don }] }, { characters: [V.c3, V.c4, V.c5] });
const atk = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));

describe('OP01-022 Brook', () => {
  it('[DON!! x1][When Attacking]: up to 2 opponent Characters get -2000 power during this turn', () => {
    const g = start();
    atk(g);
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
  });

  it('QA-OP01 Q17: two different Characters only, never -4000 on one', () => {
    const g = start();
    atk(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    expect(
      g.legal().some((a) => a.type === 'pick' && a.choice === g.find('p2', 'characters', V.c3)),
    ).toBe(false);
  });

  it('"up to 2": one, or none, may be chosen; the opposing Leader is not a candidate', () => {
    const g = start();
    atk(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('the lowering lasts the turn', () => {
    const g = start();
    atk(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    finishBattle(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    atk(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });
});
