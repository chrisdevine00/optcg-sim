/** OP03-080 Kaku. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, trash } from './helpers.ts';
import { canPick, CP, cardsIn, gone, mk, settleOrder, V } from './helpers-op03g4.ts';

const ID = 'OP03-080';
const start = (tr: string[] = [CP.c2, CP.c3, V.c1]) =>
  mk({ hand: [ID], trash: tr }, { characters: [V.c3, V.c4] });

describe('OP03-080 Kaku', () => {
  it('[On Play] place 2 "CP" cards from the trash at the bottom of the deck: K.O. up to 1 opponent Character with a cost of 3 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settleOrder(g); // exactly 2 "CP" cards: both are taken, then their order is asked
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(
      cardsIn(g, 'p1', 'deck')
        .slice(-2)
        .sort(),
    ).toEqual([CP.c2, CP.c3].sort());
  });

  it('a type including "CP" counts: {CP6} and {CP9} both qualify, a non-"CP" card is not a candidate', () => {
    const g = start([CP.c2, CP.c3, CP.c4, V.c1]);
    play(g, ID);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', CP.c2))).toBe(true);
    pick(g, [g.find('p1', 'trash', CP.c2), g.find('p1', 'trash', CP.c4)]);
    settleOrder(g);
    expect(trash(g, 'p1').sort()).toEqual([CP.c3, V.c1].sort());
  });

  it('"You may": declining places nothing and K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(trash(g, 'p1')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with only 1 "CP" card in the trash the cost cannot be paid', () => {
    const g = start([CP.c2, V.c1]);
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the cost stays paid when no Character is K.O.\'d', () => {
    const g = start();
    play(g, ID);
    accept(g);
    settleOrder(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('main');
  });
});
