/** EB01-001 Kouzuki Oden (Leader). */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { attackLeader, finishBattle, koBy, mk, WANO } from './helpers-eb01g1.ts';

const ID = 'EB01-001';
const counterOf = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p1', 'hand', card)).counter;

describe('EB01-001 Kouzuki Oden', () => {
  it('{Land of Wano} Character cards without a Counter have a +1000 Counter in the hand', () => {
    const g = mk({ leader: ID, hand: [WANO.noCounter, 'EB01-023'] });
    expect(counterOf(g, WANO.noCounter)).toBe(1000);
  });

  it('must not change a card that is not {Land of Wano} (no Counter stays none) or that already has one', () => {
    const g = mk({ leader: ID, hand: ['EB01-023', WANO.c5] });
    expect(counterOf(g, 'EB01-023') ?? 0).toBe(0);
    expect(counterOf(g, WANO.c5)).toBe(1000); // printed +1000, the highest applies (CR 2-10-4)
  });

  it('without Oden as Leader the {Land of Wano} card keeps no Counter', () => {
    const g = mk({ hand: [WANO.noCounter] });
    expect(counterOf(g, WANO.noCounter) ?? 0).toBe(0);
  });

  const attack = (chars: string[], don = 1) => {
    const g = mk({
      leader: { card: ID, don },
      characters: chars,
      costArea: { active: 5, rested: 0 },
    });
    attackLeader(g, g.leader('p1'));
    return g;
  };

  it('[DON!! x1][When Attacking]: with a {Land of Wano} Character of cost 5 or more, +1000 until the start of your next turn', () => {
    const g = attack([WANO.c5]);
    expect(g.power(g.leader('p1'))).toBe(7000); // 5000 + 1000 DON!! + 1000
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(6000); // 5000 + 1000: the DON!! bonus is [Your Turn] only, the +1000 is still there
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000); // the +1000 ended at the start of my turn (the DON!! went back at Refresh)
  });

  it('boundary: a cost 4 or less {Land of Wano} Character is not enough', () => {
    const g = attack([WANO.c2]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('a cost 5 Character that is not {Land of Wano} is not enough; no DON!! given means no effect', () => {
    const g = attack([V.c5]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    const h = attack([WANO.c5], 0);
    expect(h.power(h.leader('p1'))).toBe(5000);
  });

  it('QA-EB01 EB01-001: the +1000 stays when the condition stops being true', () => {
    const g = attack([WANO.c5]);
    finishBattle(g);
    koBy(g, 'p1', WANO.c5, 'p2');
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
