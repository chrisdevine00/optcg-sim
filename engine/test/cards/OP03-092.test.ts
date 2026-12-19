/** OP03-092 Rob Lucci. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, pick, play, trash } from './helpers.ts';
import { CP, cardsIn, mk, settleOrder, V } from './helpers-op03g4.ts';

const ID = 'OP03-092';
const start = (tr: string[] = [CP.c2, CP.c3, V.c1]) => mk({ hand: [ID], trash: tr });
const rush = (g: ReturnType<typeof start>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Rush');

describe('OP03-092 Rob Lucci', () => {
  it('[On Play] place 2 "CP" cards from the trash at the bottom of the deck: gains [Rush] this turn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settleOrder(g);
    expect(rush(g)).toBe(true);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(
      cardsIn(g, 'p1', 'deck')
        .slice(-2)
        .sort(),
    ).toEqual([CP.c2, CP.c3].sort());
  });

  it('with 3 "CP" cards, exactly 2 are chosen; a non-"CP" card is not a candidate', () => {
    const g = start([CP.c2, CP.c3, CP.c4, V.c1]);
    play(g, ID);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === g.find('p1', 'trash', V.c1))).toBe(
      false,
    );
    pick(g, [g.find('p1', 'trash', CP.c2), g.find('p1', 'trash', CP.c4)]);
    settleOrder(g);
    expect(rush(g)).toBe(true);
    expect(trash(g, 'p1').sort()).toEqual([CP.c3, V.c1].sort());
  });

  it('"You may": declining places nothing and gives no [Rush]', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(trash(g, 'p1')).toHaveLength(3);
    expect(rush(g)).toBe(false);
  });

  it('with only 1 "CP" card in the trash the cost cannot be paid and there is no [Rush]', () => {
    const g = start([CP.c2, V.c1]);
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(rush(g)).toBe(false);
  });

  it('the [Rush] lasts this turn only', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settleOrder(g);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(rush(g)).toBe(false);
  });
});
